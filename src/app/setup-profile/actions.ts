"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface UpdateProfileInput {
  username: string;
  displayName: string;
  favoriteCategoryIds: string[];
}

export async function updateProfile(data: UpdateProfileInput) {
  const { user } = await validateRequest();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { username, displayName, favoriteCategoryIds } = data;

  if (!username || username.length < 3) {
    return { error: "Username must be at least 3 characters" };
  }

  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!usernameRegex.test(username)) {
    return {
      error:
        "Username can only contain Latin letters, numbers, and underscores",
    };
  }

  if (!displayName) {
    return { error: "Display name is required" };
  }

  if (
    !Array.isArray(favoriteCategoryIds) ||
    favoriteCategoryIds.length !== 5
  ) {
    return { error: "You must select exactly 5 favorite categories" };
  }

  const uniqueCategoryIds = Array.from(
    new Set(
      favoriteCategoryIds
        .map((id) => String(id).trim())
        .filter((id) => id.length > 0),
    ),
  );

  if (uniqueCategoryIds.length !== 5) {
    return { error: "You must select exactly 5 distinct categories" };
  }

  const categories = await prisma.category.findMany({
    where: { id: { in: uniqueCategoryIds } },
    select: { id: true },
  });

  if (categories.length !== uniqueCategoryIds.length) {
    return { error: "Some of selected categories do not exist" };
  }

  const existing = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });

  if (existing && existing.id !== user.id) {
    return { error: "Username already taken" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          username,
          displayName,
          profileCompleted: true,
        },
      });

      await tx.userFavoriteCategory.deleteMany({
        where: { userId: user.id },
      });

      await tx.userFavoriteCategory.createMany({
        data: uniqueCategoryIds.map((categoryId) => ({
          userId: user.id,
          categoryId,
        })),
      });
    });

    return { success: true };
  } catch (err) {
    // Подробно логируем и возвращаем понятную причину в UI
    console.error("updateProfile failed:", err);

    let message = "Failed to update profile";
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      // например, уникальные ключи, внешние ключи и т.д.
      message = `Prisma error ${err.code}${err.meta?.cause ? `: ${err.meta.cause}` : ""}`;
    } else if (err instanceof Prisma.PrismaClientValidationError) {
      message = "Prisma validation error: invalid data sent to database";
    } else if (err instanceof Error) {
      message = err.message;
    }

    return { error: message };
  }
}
