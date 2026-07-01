import { FieldValue } from "firebase-admin/firestore";
import { requireUser, errorResponse } from "@/lib/auth-server";
import { getEntitlements, getOwnedTask } from "@/lib/task-store";
import { taskPatchSchema } from "@/lib/task-schema";
import { serializeFirestoreDoc } from "@/lib/api-response";
import { updateChecklistItem } from "@/lib/task-checklist";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await requireUser(request);
    const { taskId } = await context.params;
    const { data } = await getOwnedTask(taskId, user.uid);
    const entitlements = await getEntitlements(taskId);
    return Response.json({
      task: serializeFirestoreDoc(data),
      entitlements: serializeFirestoreDoc(entitlements)
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await requireUser(request);
    const { taskId } = await context.params;
    const patch = taskPatchSchema.parse(await request.json());
    const { ref, data } = await getOwnedTask(taskId, user.uid);
    const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (patch.status) update.status = patch.status;
    if (patch.checklistItemId && patch.checklistCompleted !== undefined) {
      update.checklistItems = updateChecklistItem(data.checklistItems, patch.checklistItemId, patch.checklistCompleted);
    }
    if (patch.note) {
      const timelineRef = ref.collection("timeline").doc();
      await timelineRef.set({
        userId: user.uid,
        type: "note",
        text: patch.note,
        createdAt: FieldValue.serverTimestamp()
      });
    }
    await ref.set(update, { merge: true });
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
