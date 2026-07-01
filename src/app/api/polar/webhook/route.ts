import { Webhooks } from "@polar-sh/nextjs";
import { FieldValue } from "firebase-admin/firestore";
import { getOptionByProductId } from "@/lib/polar-products";
import { grantTaskEntitlement } from "@/lib/task-store";
import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export const POST = Webhooks({
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET || "",
  onOrderPaid: async (payload) => {
    const order = payload.data;
    const option = order.productId ? getOptionByProductId(order.productId) : undefined;
    const userId = String(order.metadata.firebase_uid || order.customer.externalId || "");
    const taskId = String(order.metadata.task_id || "");
    if (!option || !userId || !taskId) {
      console.error("Polar order mapping failed", { orderId: order.id, productId: order.productId, userId, taskId });
      return;
    }
    await grantTaskEntitlement({
      taskId,
      userId,
      option,
      orderId: order.id,
      amount: order.totalAmount,
      currency: order.currency
    });
  },
  onOrderRefunded: async (payload) => {
    const order = payload.data;
    const orderRef = getAdminDb().collection("polarOrders").doc(order.id);
    const snapshot = await orderRef.get();
    const data = snapshot.data();
    await orderRef.set({
      status: "refunded",
      refundedAmount: order.refundedAmount,
      refundedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    if (data?.taskId && data?.optionCode) {
      const taskRef = getAdminDb().collection("returnTasks").doc(data.taskId);
      await taskRef.collection("entitlements").doc(data.optionCode).set({
        active: false,
        revokedAt: FieldValue.serverTimestamp(),
        revokeReason: "polar_refund",
        revokedOrderId: order.id
      }, { merge: true });
      await taskRef.set({ updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    }
  }
});
