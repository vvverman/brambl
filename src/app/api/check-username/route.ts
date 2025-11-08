import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const username = url.searchParams.get("username");

  if (!username || username.length < 3) {
    return NextResponse.json({ available: false, error: "Invalid username" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
  });

  return NextResponse.json({ available: user ? false : true });
}
