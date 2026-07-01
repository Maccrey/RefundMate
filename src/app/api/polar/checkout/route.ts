import { z } from "zod";
import { requireUser, errorResponse, HttpError } from "@/lib/auth-server";
import { getPolar } from "@/lib/polar";
import { getPurchaseOption } from "@/lib/polar-products";
import { getOwnedTask, getEntitlements } from "@/lib/task-store";

const requestSchema = z.object({
  taskId: z.string().min(1),
  optionCode: z.enum(["scenario", "live_chat", "complete"])
});

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const { taskId, optionCode } = requestSchema.parse(await request.json());
    await getOwnedTask(taskId, user.uid);
    const entitlements = await getEntitlements(taskId);
    if (entitlements[optionCode]?.active) throw new HttpError(409, "이미 구매한 옵션입니다.");
    const option = getPurchaseOption(optionCode);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const checkout = await getPolar().checkouts.create({
      products: [option.productId],
      externalCustomerId: user.uid,
      customerEmail: user.email,
      customerName: user.name,
      locale: "ko",
      currency: "krw",
      successUrl: `${appUrl}/payment/success?task_id=${taskId}&checkout_id={CHECKOUT_ID}`,
      returnUrl: `${appUrl}/tasks/${taskId}`,
      metadata: {
        firebase_uid: user.uid,
        task_id: taskId,
        option_code: option.code
      }
    });
    return Response.json({ url: checkout.url });
  } catch (error) {
    return errorResponse(error);
  }
}
