import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateRequest } from "@/auth";

// GET /api/moments?userId=...
// Отдаёт все моменты пользователя (без ограничений по времени жизни)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const where = userId ? { userId } : {};

    const moments = await prisma.moment.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ moments });
  } catch (error) {
    console.error("GET /api/moments error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error while fetching moments";
    return NextResponse.json(
      { error: `Failed to fetch moments: ${message}` },
      { status: 500 },
    );
  }
}

// POST /api/moments
// Создаёт один момент (фото или видео) для текущего пользователя
// + связанный Post, к которому будут привязаны лайки/комменты/закладки
export async function POST(req: NextRequest) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const {
      mediaUrl,
      mediaType,
      text,
      durationMs,
      groupId,
      overlayJson,
    } = body as {
      mediaUrl?: string;
      mediaType?: "IMAGE" | "VIDEO";
      text?: string | null;
      durationMs?: number | null;
      groupId?: string | null;
      overlayJson?: unknown;
    };

    if (!mediaUrl || !mediaType) {
      return NextResponse.json(
        { error: "mediaUrl and mediaType are required" },
        { status: 400 },
      );
    }

    if (mediaType !== "IMAGE" && mediaType !== "VIDEO") {
      return NextResponse.json(
        { error: "mediaType must be IMAGE or VIDEO" },
        { status: 400 },
      );
    }

    let safeDuration: number | null = null;

    if (mediaType === "VIDEO") {
      if (typeof durationMs !== "number" || !Number.isFinite(durationMs)) {
        return NextResponse.json(
          { error: "durationMs is required for VIDEO moments" },
          { status: 400 },
        );
      }

      // Ограничиваем длительность одной сторис: >0.2 c и не более ~15 c
      // Даём небольшой запас до 16000 мс, чтобы не срабатывать на погрешности ffmpeg. [web:1352][web:1361]
      if (durationMs < 200 || durationMs > 16000) {
        return NextResponse.json(
          { error: "durationMs for VIDEO must be between 200 and 16000 ms (<= 15 seconds)" },
          { status: 400 },
        );
      }

      safeDuration = Math.round(durationMs);
    }

    // 1) Создаём связанный Post как надсущность для лайков/комментов/закладок
    const post = await prisma.post.create({
      data: {
        userId: user.id,
        // Легаси-поле type, чтобы не ломать существующий код
        type: "MOMENT",
        // Надсущность: помечаем как момент
        kind: "MOMENT",
        // Формат: видео или фото
        format: mediaType === "VIDEO" ? "VIDEO" : "PHOTO",
        // Текст момента кладём в content поста (или пустую строку)
        content: (text ?? "").toString(),
        title: null,
        aspectRatio: "VERTICAL_9_16",
        attachments: {
          create: [
            {
              type: mediaType,
              url: mediaUrl,
            },
          ],
        },
      },
    });

    // 2) Создаём сам Moment и привязываем к только что созданному Post
    const moment = await prisma.moment.create({
      data: {
        userId: user.id,
        mediaUrl,
        mediaType,
        text: text ?? null,
        durationMs: safeDuration,
        groupId: groupId ?? null,
        // overlayJson хранится как есть, без валидации на этом уровне
        overlayJson: overlayJson ?? null,
        postId: post.id,
      },
    });

    return NextResponse.json({ moment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/moments error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error while creating moment";
    return NextResponse.json(
      { error: `Failed to create moment: ${message}` },
      { status: 500 },
    );
  }
}
