import { requireUser, errorResponse } from "@/lib/auth-server";
import { getPolar } from "@/lib/polar";

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await getPolar().customerSessions.create({
      externalCustomerId: user.uid,
      returnUrl: `${appUrl}/dashboard`
    });

    return Response.json({ url: session.customerPortalUrl });
  } catch (error) {
    return errorResponse(error);
  }
}
