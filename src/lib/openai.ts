import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAI() {
  if (client) return client;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY가 설정되지 않았습니다.");
  client = new OpenAI({ apiKey });
  return client;
}

export const textModel = process.env.OPENAI_TEXT_MODEL || "gpt-5.4-mini";
