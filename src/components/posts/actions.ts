"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getPostDataSelect } from "@/lib/types";

export async function getPostById(id: string) {
  const { user } = await validateRequest();
  const loggedInUserId = user?.id ?? "";

  const post = await prisma.post.findUnique({
    where: { id },
    select: getPostDataSelect(loggedInUserId),
  });

  return post;
}

export async function getSimilarPostsForPost(id: string) {
  const { user } = await validateRequest();
  const loggedInUserId = user?.id ?? "";

  const current = await prisma.post.findUnique({
    where: { id },
    include: {
      categories: true,
    },
  });

  if (!current) {
    return [];
  }

  const categoryIds = current.categories.map((c) => c.categoryId);

  if (categoryIds.length === 0) {
    return [];
  }

  const similar = await prisma.post.findMany({
    where: {
      id: { not: id },
      type: current.type,
      categories: {
        some: {
          categoryId: { in: categoryIds },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
    select: getPostDataSelect(loggedInUserId),
  });

  return similar;
}

export async function deletePost(id: string) {
  const { user } = await validateRequest();

  if (!user) throw new Error("Unauthorized");

  const post = await prisma.post.findUnique({
    where: { id },
  });

  if (!post) throw new Error("Post not found");

  if (post.userId !== user.id) throw new Error("Unauthorized");

  const deletedPost = await prisma.post.delete({
    where: { id },
    select: getPostDataSelect(user.id),
  });

  return deletedPost;
}
