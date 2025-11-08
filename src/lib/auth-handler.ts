import { auth } from "@/auth";

export async function handleAuth(request: Request): Promise<Response> {
  try {
    return await auth.handler(request);
  } catch (error) {
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
