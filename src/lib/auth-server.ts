import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth } from "@/lib/firebase-admin";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export async function requireUser(request: Request): Promise<DecodedIdToken> {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    throw new HttpError(401, "로그인이 필요합니다.");
  }

  try {
    return await getAdminAuth().verifyIdToken(token);
  } catch {
    throw new HttpError(401, "로그인 정보가 만료되었거나 유효하지 않습니다.");
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  console.error("Unhandled API error", error);
  return Response.json(
    { error: "요청을 처리하지 못했습니다." },
    { status: 500 }
  );
}
