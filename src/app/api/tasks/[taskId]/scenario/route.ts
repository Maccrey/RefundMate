import { FieldValue } from "firebase-admin/firestore";
import { requireUser, errorResponse, HttpError } from "@/lib/auth-server";
import { getOwnedTask, requireFeature } from "@/lib/task-store";
import { getOpenAI, textModel } from "@/lib/openai";
import { scenarioSystemPrompt } from "@/lib/prompts";
import { scenarioSchema, scenarioJsonSchema } from "@/lib/task-schema";
import { parseStructuredOutput } from "@/lib/ai-json";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await requireUser(request);
    const { taskId } = await context.params;
    const { ref, data } = await getOwnedTask(taskId, user.uid);
    if (!data.diagnosis) throw new HttpError(409, "먼저 AI 진단을 완료해 주세요.");
    await requireFeature(taskId, "scenario");

    const response = await getOpenAI().responses.create({
      model: textModel,
      instructions: scenarioSystemPrompt,
      input: JSON.stringify({ input: data.input, diagnosis: data.diagnosis }),
      text: {
        format: {
          type: "json_schema",
          name: "return_scenario",
          strict: true,
          schema: scenarioJsonSchema
        }
      }
    });
    const scenario = parseStructuredOutput(scenarioSchema, response.output_text, "반품 시나리오");
    await ref.set({
      scenario,
      status: data.status === "diagnosed" ? "preparing" : data.status,
      scenarioGeneratedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return Response.json(scenario);
  } catch (error) {
    return errorResponse(error);
  }
}
