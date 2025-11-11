"use client";

import { useSession } from "./SessionProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OnboardingRedirect() {
  const { user } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (user && (!user.username || user.username.trim() === "")) {
      router.push("/onboarding");
    }
  }, [user, router]);

  return null;
}
