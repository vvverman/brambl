import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { cache } from "react";
import prisma from "./lib/prisma";

async function generateUniqueUsername(baseUsername: string): Promise<string> {
  let username = baseUsername;
  let counter = 0;

  while (true) {
    const existing = await prisma.user.findUnique({
      where: { username },
    });

    if (!existing) {
      return username;
    }

    counter++;
    username = `${baseUsername}${counter}`;
  }
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  // Хук БД: после создания пользователя создаём дефолтный PERSONAL-профиль
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await prisma.profile.create({
              data: {
                userId: user.id,
                type: "PERSONAL",
              },
            });
          } catch (e) {
            // если профиль уже есть или другая ошибка — не ломаем авторизацию
          }
        },
      },
    },
  },

  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  trustedOrigins: ["http://localhost:8080"],

  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
        input: true,
      },
      displayName: {
        type: "string",
        required: false,
        input: true,
      },
      profileCompleted: {
        type: "boolean",
        required: false,
        input: false,
      },
    },
  },

  plugins: [
    genericOAuth({
      config: [
        {
          providerId: "google",
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth",
          tokenUrl: "https://oauth2.googleapis.com/token",
          userInfoUrl: "https://www.googleapis.com/oauth2/v3/userinfo",
          scopes: ["openid", "email", "profile"],
          mapProfileToUser: async (profile: any) => {
            // Проверяем, существует ли пользователь
            const existingUser = await prisma.user.findUnique({
              where: { email: profile.email },
            });

            // Если пользователь уже есть — НЕ обновляем username и displayName
            if (existingUser) {
              return {
                id: profile.sub,
                email: profile.email,
                name: profile.name,
                emailVerified: profile.email_verified,
                image: profile.picture,
                // НЕ отправляем username и displayName — оставляем существующие
              };
            }

            // Новый пользователь — генерируем username
            const baseUsername = profile.email.split("@")[0];
            const username = await generateUniqueUsername(baseUsername);

            return {
              id: profile.sub,
              email: profile.email,
              name: profile.name,
              username: username,
              displayName: profile.name,
              emailVerified: profile.email_verified,
              image: profile.picture,
            };
          },
        },
      ],
    }),
  ],
});

export const validateRequest = cache(async () => {
  const headersList = await headers();
  const cookieHeader = headersList.get("cookie");

  if (!cookieHeader) {
    return { user: null, session: null };
  }

  try {
    const session = await auth.api.getSession({
      headers: {
        cookie: cookieHeader,
      },
    });

    if (!session) {
      return { user: null, session: null };
    }

    // перечитываем пользователя из БД, чтобы получить актуальный profileCompleted
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        username: true,
        displayName: true,
        profileCompleted: true,
        email: true,
        avatarUrl: true,
      },
    });

    if (!dbUser) {
      return { user: null, session: null };
    }

    return {
      user: {
        ...session.user,
        profileCompleted: dbUser.profileCompleted,
      },
      session: session.session,
    };
  } catch (error) {
    return { user: null, session: null };
  }
});
