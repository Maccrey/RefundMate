import { FieldValue } from "firebase-admin/firestore";
import { requireUser, errorResponse } from "@/lib/auth-server";
import { getOwnedTask } from "@/lib/task-store";
import { calculateReturnScore } from "@/lib/return-score";
import { returnTaskInputSchema, diagnosisAiSchema, diagnosisAiJsonSchema } from "@/lib/task-schema";
import { getOpenAI, textModel } from "@/lib/openai";
import { diagnosisSystemPrompt } from "@/lib/prompts";
import { parseStructuredOutput } from "@/lib/ai-json";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await requireUser(request);
    const { taskId } = await context.params;
    const { ref, data } = await getOwnedTask(taskId, user.uid);
    const input = returnTaskInputSchema.parse(data.input);
    const score = calculateReturnScore(input);

    const response = await getOpenAI().responses.create({
      model: textModel,
      instructions: diagnosisSystemPrompt,
      input: JSON.stringify({ input, fixedScore: score }),
      text: {
        format: {
          type: "json_schema",
          name: "return_task_diagnosis",
          strict: true,
          schema: diagnosisAiJsonSchema
        }
      }
    });
    const ai = parseStructuredOutput(diagnosisAiSchema, response.output_text, "AI 진단");
    const diagnosis = {
      ...score,
      ...ai,
      missingInformation: Array.from(new Set([...score.missingInformation, ...ai.missingInformation])),
      disclaimer: "이 수치는 입력 정보에 적용한 규칙 기반 AI 추정 점수이며 통계적 성공 확률이나 법률적 판단이 아닙니다. 실제 결과는 상품 상태, 판매자 정책, 증거와 사실관계에 따라 달라집니다."
    };

    await ref.set({
      diagnosis,
      status: "diagnosed",
      diagnosedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await ref.collection("timeline").add({
      userId: user.uid,
      type: "diagnosis",
      text: `반품 가능성 추정 점수 ${diagnosis.estimatedProbability}%`,
      createdAt: FieldValue.serverTimestamp()
    });

    return Response.json(diagnosis);
  } catch (error) {
    return errorResponse(error);
  }
}
