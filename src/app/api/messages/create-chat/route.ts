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
          { users: { some: { userId: user.id } } },
          { users: { some: { userId: participantId } } },
        ],
      },
      include: {
        users: {
          where: { userId: { not: user.id } },
          include: {
            user: {
              select: { id: true, username: true, displayName: true, avatarUrl: true },
            },
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: { content: true, createdAt: true },
        },
      },
    });

    if (existingChat) {
      const formatted = {
        id: existingChat.id,
        participants: existingChat.users.map((u) => u.user),
        messages: existingChat.messages,
      };
      return NextResponse.json(formatted);
    }

    // Создаём новый чат
    const newChat = await prisma.conversation.create({
      data: {
        users: {
          create: [
            { userId: user.id },
            { userId: participantId },
          ],
        },
      },
      include: {
        users: {
          where: { userId: { not: user.id } },
          include: {
            user: {
              select: { id: true, username: true, displayName: true, avatarUrl: true },
            },
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: { content: true, createdAt: true },
        },
      },
    });

    const formatted = {
      id: newChat.id,
      participants: newChat.users.map((u) => u.user),
      messages: newChat.messages,
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
