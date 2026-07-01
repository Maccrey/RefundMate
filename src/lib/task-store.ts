import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { HttpError } from "@/lib/auth-server";
import type { PurchaseOption } from "@/lib/polar-products";
import type { ChatReply } from "@/lib/task-schema";

export async function getOwnedTask(taskId: string, userId: string) {
  const ref = getAdminDb().collection("returnTasks").doc(taskId);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new HttpError(404, "반품 태스크를 찾을 수 없습니다.");
  const data = snapshot.data();
  if (data?.userId !== userId) throw new HttpError(403, "접근 권한이 없습니다.");
  return { ref, data: { id: snapshot.id, ...(data as Record<string, unknown>) } as Record<string, any> & { id: string } };
}

export async function getEntitlements(taskId: string) {
  const snapshot = await getAdminDb().collection("returnTasks").doc(taskId).collection("entitlements").get();
  return Object.fromEntries(snapshot.docs.map((doc) => [doc.id, doc.data()]));
}

export async function grantTaskEntitlement(input: {
  taskId: string;
  userId: string;
  option: PurchaseOption;
  orderId: string;
  amount: number;
  currency: string;
}) {
  const db = getAdminDb();
  const taskRef = db.collection("returnTasks").doc(input.taskId);
  const entitlementRef = taskRef.collection("entitlements").doc(input.option.code);
  const orderRef = db.collection("polarOrders").doc(input.orderId);

  await db.runTransaction(async (tx) => {
    const order = await tx.get(orderRef);
    if (order.exists) return;
    const task = await tx.get(taskRef);
    if (!task.exists || task.data()?.userId !== input.userId) {
      throw new Error("Polar 주문과 반품 태스크를 연결할 수 없습니다.");
    }
    tx.set(entitlementRef, {
      optionCode: input.option.code,
      active: true,
      grantsScenario: input.option.grantsScenario,
      grantsFollowUp: input.option.grantsFollowUp,
      chatTurnsGranted: input.option.chatTurns,
      chatTurnsUsed: 0,
      orderId: input.orderId,
      grantedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    tx.create(orderRef, {
      userId: input.userId,
      taskId: input.taskId,
      optionCode: input.option.code,
      productId: input.option.productId,
      amount: input.amount,
      currency: input.currency,
      status: "paid",
      paidAt: FieldValue.serverTimestamp()
    });
    tx.set(taskRef, {
      lastPaidOptionCode: input.option.code,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  });
}

export async function requireFeature(taskId: string, feature: "scenario" | "chat") {
  const entitlements = await getEntitlements(taskId);
  const active = Object.values(entitlements).filter((value) => Boolean((value as { active?: boolean }).active));
  if (feature === "scenario" && !active.some((value) => Boolean((value as { grantsScenario?: boolean }).grantsScenario))) {
    throw new HttpError(402, "맞춤 반품 시나리오 옵션 결제가 필요합니다.");
  }
  if (feature === "chat") {
    const available = active.find((value) => {
      const item = value as { chatTurnsGranted?: number; chatTurnsUsed?: number };
      return Number(item.chatTurnsGranted || 0) > Number(item.chatTurnsUsed || 0);
    });
    if (!available) throw new HttpError(402, "실시간 답변 코치 이용권이 없거나 모두 사용했습니다.");
  }
  return entitlements;
}

export async function recordChatReplyAndConsumeTurn(input: {
  taskId: string;
  userId: string;
  sellerMessage: string;
  reply: ChatReply;
}) {
  const db = getAdminDb();
  const taskRef = db.collection("returnTasks").doc(input.taskId);
  const entitlementCollection = taskRef.collection("entitlements");
  const chatTurnRef = taskRef.collection("chatTurns").doc();

  return db.runTransaction(async (tx) => {
    const task = await tx.get(taskRef);
    if (!task.exists || task.data()?.userId !== input.userId) throw new HttpError(403, "접근 권한이 없습니다.");

    const snapshots = await tx.get(entitlementCollection);
    const candidate = snapshots.docs.find((doc) => {
      const data = doc.data();
      return data.active && Number(data.chatTurnsGranted || 0) > Number(data.chatTurnsUsed || 0);
    });
    if (!candidate) throw new HttpError(402, "실시간 답변 코치 이용 횟수가 없습니다.");

    const data = candidate.data();
    const nextUsed = Number(data.chatTurnsUsed || 0) + 1;
    tx.update(candidate.ref, {
      chatTurnsUsed: nextUsed,
      updatedAt: FieldValue.serverTimestamp()
    });
    tx.set(chatTurnRef, {
      userId: input.userId,
      sellerMessage: input.sellerMessage,
      reply: input.reply,
      optionCode: candidate.id,
      createdAt: FieldValue.serverTimestamp()
    });
    tx.set(taskRef, {
      status: "contacted",
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });

    return {
      optionCode: candidate.id,
      remaining: Number(data.chatTurnsGranted || 0) - nextUsed
    };
  });
}
