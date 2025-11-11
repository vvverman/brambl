import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { cache } from "react";
import prisma from "./lib/prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      redirectOnSignIn: (user) => {
        return user.username ? "/" : "/onboarding";
      },
    },
  },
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

    return {
      user: session.user,
      session: session.session,
    };
  } catch (error) {
    return { user: null, session: null };
  }
});
