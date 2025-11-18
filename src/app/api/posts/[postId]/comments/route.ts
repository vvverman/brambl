import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getCommentDataSelect, CommentsPage } from "@/lib/types";

const COMMENTS_PAGE_SIZE = 10;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const { postId } = await params;
    const { user: loggedInUser } = await validateRequest();

    if (!loggedInUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const cursor = url.searchParams.get("cursor");

    const comments = await prisma.comment.findMany({
      where: { postId },
      select: getCommentDataSelect(loggedInUser.id),
      orderBy: { createdAt: "desc" },
      take: COMMENTS_PAGE_SIZE + 1,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
    });

    let previousCursor: string | null = null;

    if (comments.length > COMMENTS_PAGE_SIZE) {
      comments.pop();
      previousCursor = comments[comments.length - 1]?.id ?? null;
    }

    const result: CommentsPage = {
      comments,
      previousCursor,
    };

    return Response.json(result);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 },
    );;
  }
}
