import { auth } from "@/auth";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    return Response.json(session.user);
  } catch (error) {
    console.error("Session error:", error);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}
