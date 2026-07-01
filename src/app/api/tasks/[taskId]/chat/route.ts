import { z } from "zod";
import { requireUser, errorResponse } from "@/lib/auth-server";
import { getOwnedTask, recordChatReplyAndConsumeTurn, requireFeature } from "@/lib/task-store";
import { getOpenAI, textModel } from "@/lib/openai";
import { liveChatSystemPrompt } from "@/lib/prompts";
import { chatReplyJsonSchema, chatReplySchema } from "@/lib/task-schema";
import { parseStructuredOutput } from "@/lib/ai-json";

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
    const { data } = await getOwnedTask(taskId, user.uid);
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
    const reply = parseStructuredOutput(chatReplySchema, response.output_text, "실시간 답변 코치");
    const usage = await recordChatReplyAndConsumeTurn({
      taskId,
      userId: user.uid,
      sellerMessage: payload.sellerMessage,
      reply
    });
    return Response.json({ reply, remaining: usage.remaining });
  } catch (error) {
    return errorResponse(error);
  }
}
