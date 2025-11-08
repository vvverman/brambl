import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    // Замените логику авторизации на вашу, или временно отключите,
    // если не нужна авторизация (но лучше исправить потом на нормальную)
    
    // Например, временно пропустим авторизацию:
    // const user = true;

    // if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const chatId = req.nextUrl.searchParams.get("chatId");
    if (!chatId) return NextResponse.json({ error: "Missing chatId" }, { status: 400 });

    const messages = await prisma.message.findMany({
      where: { conversationId: chatId },
      include: {
        sender: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 50,
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
