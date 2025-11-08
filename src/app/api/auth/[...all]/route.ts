import { auth } from "@/auth";

async function handler(req: Request) {
  const url = new URL(req.url);
  console.log("Request:", req.method, url.pathname);
  
  const response = await auth.handler(req);
  console.log("Response status:", response.status);
  
  return response;
}

export { handler as GET, handler as POST };
