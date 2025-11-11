import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function generateUsername(email: string): string {
  const base = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const randomSuffix = Math.floor(Math.random() * 10000);
  return `${base}${randomSuffix}`;
}

export async function POST(request: NextRequest) {
  try {
    const { userId, email } = await request.json();

    if (!userId || !email) {
      return NextResponse.json({ error: "Missing userId or email" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.username && user.displayName) {
      return NextResponse.json({ message: "User already updated" });
    }

    const username = user.username || generateUsername(email);
    const displayName = user.displayName || email.split("@")[0];

    await prisma.user.update({
      where: { id: userId },
      data: { username, displayName },
    });

    return NextResponse.json({ message: "User updated", username, displayName });
  } catch (error) {
    console.error("Failed to update user", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
