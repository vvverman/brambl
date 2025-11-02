import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { user } = await validateRequest();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { participantId } = await req.json();

    if (!participantId) {
      return NextResponse.json({ error: "Missing participantId" }, { status: 400 });
    }

    // Проверяем, существует ли уже чат
    const existingChat = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { id: user.id } } },
          { participants: { some: { id: participantId } } },
        ],
      },
      include: {
        participants: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: { content: true, createdAt: true },
        },
      },
    });

    if (existingChat) {
      return NextResponse.json(existingChat);
    }

    // Создаём новый чат
    const newChat = await prisma.conversation.create({
      data: {
        participants: {
          connect: [{ id: user.id }, { id: participantId }],
        },
      },
      include: {
        participants: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: { content: true, createdAt: true },
        },
      },
    });

    return NextResponse.json(newChat);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
