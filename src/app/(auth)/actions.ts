"use server";

import { auth } from "@/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logout() {
  await auth.api.signOut({
    headers: {
      cookie: (await cookies()).toString(),
    },
  });

  return redirect("/login");
}
