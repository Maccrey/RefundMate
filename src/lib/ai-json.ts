import type { ZodType } from "zod";
import { HttpError } from "@/lib/auth-server";

export function parseStructuredOutput<T>(
  schema: ZodType<T>,
  outputText: string,
  label: string
): T {
  try {
    return schema.parse(JSON.parse(outputText));
  } catch (error) {
    console.error(`${label} structured output parse failed`, error);
    throw new HttpError(502, `${label} 응답 형식이 올바르지 않습니다. 잠시 후 다시 시도해 주세요.`);
  }
}
