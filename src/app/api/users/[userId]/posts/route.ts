import { NextRequest } from "next/server";
import { getPostDataInclude } from "@/lib/types";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");
  const loggedInUserId = searchParams.get("userId");

  console.log('API called with userId:', userId, 'loggedInUserId:', loggedInUserId, 'cursor:', cursor);

  try {
    const where = {
      userId: userId,
    };

    const posts = await prisma.post.findMany({
      where: cursor
        ? {
            ...where,
            createdAt: { lt: new Date(cursor) },
          }
        : where,
      orderBy: { createdAt: "desc" },
      take: 10,
      include: getPostDataInclude(loggedInUserId || null),
    });

    console.log('Fetched posts:', posts.length, 'IDs:', posts.map(p => p.id));

    const nextCursor = posts.length === 10 ? posts[posts.length - 1].createdAt.toISOString() : null;

    return Response.json({
      posts,
      nextCursor,
    });
  } catch (error) {
    console.error('API error:', error);
    return Response.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
