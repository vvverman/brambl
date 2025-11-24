"use server";

import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface UpdateDatingProfileInput {
  profileId: string;
  username: string;
  displayName: string;
  about?: string;
  city?: string;
  age?: number | null;
  preferredAgeMin?: number | null;
  preferredAgeMax?: number | null;
  gender?: string;
  lookingFor?: string;
  goals?: string;
  lifestyle?: string;
  searchRadiusKm?: number | null;
}

export async function updateDatingProfile(data: UpdateDatingProfileInput) {
  const { user } = await validateRequest();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const {
    profileId,
    username,
    displayName,
    about,
    city,
    age,
    preferredAgeMin,
    preferredAgeMax,
    gender,
    lookingFor,
    goals,
    lifestyle,
    searchRadiusKm,
  } = data;

  if (!profileId) {
    return { error: "Missing profileId" };
  }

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

  if (!displayName || displayName.trim().length === 0) {
    return { error: "Display name is required" };
  }

  // Проверяем, что профиль существует и принадлежит текущему юзеру
  const profile = await prisma.profile.findFirst({
    where: {
      id: profileId,
      userId: user.id,
      type: "DATING",
    },
    include: {
      datingProfile: true,
    },
  });

  if (!profile) {
    return { error: "Dating profile not found" };
  }

  // Проверяем уникальность username (чтобы не пересекаться с другими аккаунтами)
  const existing = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });

  if (existing && existing.id !== user.id) {
    return { error: "Username already taken" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Обновляем глобальный username/displayName пользователя
      await tx.user.update({
        where: { id: user.id },
        data: {
          username,
          displayName,
        },
      });

      // Обновляем/создаём анкету дейтинга
      await tx.datingProfile.upsert({
        where: { profileId: profile.id },
        create: {
          profileId: profile.id,
          displayName,
          about: about ?? null,
          city: city ?? null,
          searchRadiusKm:
            typeof searchRadiusKm === "number" ? searchRadiusKm : null,
          age: typeof age === "number" ? age : null,
          preferredAgeMin:
            typeof preferredAgeMin === "number" ? preferredAgeMin : null,
          preferredAgeMax:
            typeof preferredAgeMax === "number" ? preferredAgeMax : null,
          gender: gender ?? null,
          lookingFor: lookingFor ?? null,
          goals: goals ?? null,
          lifestyle: lifestyle ?? null,
        },
        update: {
          displayName,
          about: about ?? null,
          city: city ?? null,
          searchRadiusKm:
            typeof searchRadiusKm === "number" ? searchRadiusKm : null,
          age: typeof age === "number" ? age : null,
          preferredAgeMin:
            typeof preferredAgeMin === "number" ? preferredAgeMin : null,
          preferredAgeMax:
            typeof preferredAgeMax === "number" ? preferredAgeMax : null,
          gender: gender ?? null,
          lookingFor: lookingFor ?? null,
          goals: goals ?? null,
          lifestyle: lifestyle ?? null,
        },
      });
    });

    const redirectTo = `/date/${username}`;

    return { success: true, redirectTo };
  } catch (err) {
    console.error("updateDatingProfile failed:", err);

    let message = "Failed to update dating profile";
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      message = `Prisma error ${err.code}${err.meta?.cause ? `: ${err.meta.cause}` : ""}`;
    } else if (err instanceof Prisma.PrismaClientValidationError) {
      message = "Prisma validation error: invalid data sent to database";
    } else if (err instanceof Error) {
      message = err.message;
    }

    return { error: message };
  }
}
