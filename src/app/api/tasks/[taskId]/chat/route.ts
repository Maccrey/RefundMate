import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { requireUser, errorResponse } from "@/lib/auth-server";
import { consumeChatTurn, getOwnedTask, requireFeature } from "@/lib/task-store";
import { getOpenAI, textModel } from "@/lib/openai";
import { liveChatSystemPrompt } from "@/lib/prompts";
import { chatReplyJsonSchema, chatReplySchema } from "@/lib/task-schema";

const requestSchema = z.object({
  sellerMessage: z.string().trim().min(1).max(3000),
  conversation: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(3000) })).max(12).default([])
});

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await requireUser(request);
    const { taskId } = await context.params;
    const payload = requestSchema.parse(await request.json());
    const { ref, data } = await getOwnedTask(taskId, user.uid);
    await requireFeature(taskId, "chat");

    const response = await getOpenAI().responses.create({
      model: textModel,
      instructions: liveChatSystemPrompt,
      input: JSON.stringify({
        task: data.input,
        diagnosis: data.diagnosis,
        scenario: data.scenario ?? null,
        recentConversation: payload.conversation,
        sellerMessage: payload.sellerMessage
      }),
      text: {
        format: {
          type: "json_schema",
          name: "return_live_reply",
          strict: true,
          schema: chatReplyJsonSchema
        }
      }
    });
    const reply = chatReplySchema.parse(JSON.parse(response.output_text));
    const usage = await consumeChatTurn(taskId, user.uid);
    await ref.collection("chatTurns").add({
      userId: user.uid,
      sellerMessage: payload.sellerMessage,
      reply,
      optionCode: usage.optionCode,
      createdAt: FieldValue.serverTimestamp()
    });
    await ref.set({ status: "contacted", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return Response.json({ reply, remaining: usage.remaining });
  } catch (error) {
    return errorResponse(error);
  }
}
