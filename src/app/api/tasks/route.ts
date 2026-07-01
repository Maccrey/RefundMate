import { FieldValue } from "firebase-admin/firestore";
import { requireUser, errorResponse } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { returnTaskInputSchema } from "@/lib/task-schema";
import { serializeFirestoreDoc } from "@/lib/api-response";
import { defaultChecklistItems } from "@/lib/task-checklist";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const snapshot = await getAdminDb()
      .collection("returnTasks")
      .where("userId", "==", user.uid)
      .orderBy("updatedAt", "desc")
      .limit(50)
      .get();
    const tasks = snapshot.docs.map((doc) => {
      const data = serializeFirestoreDoc(doc.data());
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null
      };
    });
    return Response.json({ tasks });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const input = returnTaskInputSchema.parse(await request.json());
    const ref = getAdminDb().collection("returnTasks").doc();
    await ref.set({
      userId: user.uid,
      input,
      title: input.title,
      platform: input.platform,
      status: "draft",
      checklistItems: defaultChecklistItems,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    return Response.json({ taskId: ref.id }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
