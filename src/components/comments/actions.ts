"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getCommentDataSelect } from "@/lib/types";
import { createCommentSchema } from "@/lib/validation";

export async function submitComment({
  postId,
  postAuthorId,
  content,
}: {
  postId: string;
  postAuthorId: string;
  content: string;
}) {
  try {
    const { user } = await validateRequest();

    if (!user) throw new Error("Unauthorized");

    const { content: contentValidated } = createCommentSchema.parse({
      content,
    });

    const [newComment] = await prisma.$transaction([
      prisma.comment.create({
        data: {
          content: contentValidated,
          postId,
          userId: user.id,
        },
        select: getCommentDataSelect(user.id),
      }),
      ...(postAuthorId !== user.id
        ? [
            prisma.notification.create({
              data: {
                issuerId: user.id,
                recipientId: postAuthorId,
                postId,
                type: "COMMENT",
              },
            }),
          ]
        : []),
    ]);

    return newComment;
  } catch (error) {
    console.error("submitComment error:", error);
    throw error;
  }
}

export async function deleteComment(id: string) {
  const { user } = await validateRequest();

  if (!user) throw new Error("Unauthorized");

  const comment = await prisma.comment.findUnique({
    where: { id },
  });

  if (!comment) throw new Error("Comment not found");

  if (comment.userId !== user.id) throw new Error("Unauthorized");

  const deletedComment = await prisma.comment.delete({
    where: { id },
    select: getCommentDataSelect(user.id),
  });

  return deletedComment;
}
