"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

export default function OAuthSignInButton() {
  const handleSignIn = async () => {
    await signIn.social({
      provider: "google",
      callbackURL: "/setup-profile",
    });
  };

  return (
    <Button onClick={handleSignIn} variant="outline">
      Sign in with OAuth Provider
    </Button>
  );
}
