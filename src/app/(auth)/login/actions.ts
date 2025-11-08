"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { loginSchema, LoginValues } from "@/lib/validation";
import { redirect } from "next/navigation";

export async function login(
  credentials: LoginValues,
): Promise<{ error: string }> {
  try {
    const { username, password } = loginSchema.parse(credentials);

    const user = await prisma.user.findFirst({
      where: {
        username: {
          equals: username,
          mode: "insensitive",
        },
      },
    });

    if (!user) {
      return {
        error: "Incorrect username or password",
      };
    }

    const result = await auth.api.signInEmail({
      email: user.email!,
      password,
    });

    return redirect("/");
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    console.error(error);
    return {
      error: "Something went wrong. Please try again.",
    };
  }
}
