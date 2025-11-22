import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateRequest } from "@/auth";

export async function GET(req: NextRequest) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(req.url);
    const limitUsersParam = searchParams.get("limitUsers");
    const limitUsers =
      limitUsersParam && !Number.isNaN(Number(limitUsersParam))
        ? Math.max(1, Math.min(100, Number(limitUsersParam)))
        : 50;

    const now = new Date();
    const since48h = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const since12h = new Date(now.getTime() - 12 * 60 * 60 * 1000);

    // Берём все моменты за 48 часов с пользователями
    const recentMoments = await prisma.moment.findMany({
      where: {
        createdAt: {
          gte: since48h,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
      },
    });

    if (recentMoments.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const momentIds = recentMoments.map((m) => m.id);

    // Берём все просмотры этих моментов текущим пользователем
    const views = await prisma.momentView.findMany({
      where: {
        userId: user.id,
        momentId: {
          in: momentIds,
        },
      },
    });

    const viewByMomentId = new Map<string, (typeof views)[number]>();
    for (const v of views) {
      viewByMomentId.set(v.momentId, v);
    }

    type FeedUserEntry = {
      userId: string;
      username: string | null;
      displayName: string | null;
      avatarUrl: string | null;
      lastMoment: {
        id: string;
        mediaUrl: string;
        mediaType: "IMAGE" | "VIDEO";
        text: string | null;
        createdAt: string;
        durationMs: number | null;
      };
      hasUnseen: boolean;
    };

    const byUser = new Map<string, FeedUserEntry>();

    for (const moment of recentMoments) {
      const v = viewByMomentId.get(moment.id);

      // Момент считается "активным" в фиде, если:
      // - создан за последние 48 часов
      // - либо не просмотрен, либо просмотрен менее 12 часов назад
      const activeForUser =
        !v || v.firstViewedAt > since12h;

      if (!activeForUser) {
        continue;
      }

      const existing = byUser.get(moment.userId);

      const baseMoment = {
        id: moment.id,
        mediaUrl: moment.mediaUrl,
        mediaType: moment.mediaType,
        text: moment.text ?? null,
        createdAt: moment.createdAt.toISOString(),
        durationMs: moment.durationMs ?? null,
      };

      const hasUnseenForUser = !v; // есть хотя бы один момент без просмотра

      if (!existing) {
        byUser.set(moment.userId, {
          userId: moment.userId,
          username: moment.user.username ?? null,
          displayName: moment.user.displayName ?? null,
          avatarUrl: moment.user.avatarUrl ?? null,
          lastMoment: baseMoment,
          hasUnseen: hasUnseenForUser,
        });
      } else {
        // moments отсортированы по createdAt desc, поэтому первый встреченный — самый свежий
        // hasUnseen остаётся true, если был хотя бы один непросмотренный
        existing.hasUnseen = existing.hasUnseen || hasUnseenForUser;
      }

      if (byUser.size >= limitUsers) {
        break;
      }
    }

    const items = Array.from(byUser.values());

    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/moments/feed error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error while fetching feed";
    return NextResponse.json(
      { error: `Failed to fetch moments feed: ${message}` },
      { status: 500 },
    );
  }
}
