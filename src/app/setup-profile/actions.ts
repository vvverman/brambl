"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

export async function updateProfile(data: { username: string; displayName: string }) {
  const { user } = await validateRequest();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { username, displayName } = data;

  if (!username || username.length < 3) {
    return { error: "Username must be at least 3 characters" };
  }

  // Проверка на латиницу и допустимые символы
  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!usernameRegex.test(username)) {
    return { error: "Username can only contain Latin letters, numbers, and underscores" };
  }

  if (!displayName) {
    return { error: "Display name is required" };
  }

  const existing = await prisma.user.findUnique({
    where: { username },
  });

  if (existing && existing.id !== user.id) {
    return { error: "Username already taken" };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { username, displayName, profileCompleted: true },
    });

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Failed to update profile" };
  }
}
