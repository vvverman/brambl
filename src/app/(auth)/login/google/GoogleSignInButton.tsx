"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

export default function GoogleSignInButton() {
  const handleGoogleSignIn = async () => {
    console.log("Clicked");
    await signIn.social({
      provider: "google",
      callbackURL: "/setup-profile",
    });
  };

  return (
    <Button
      variant="outline"
      className="bg-white text-black hover:bg-gray-100 hover:text-black"
      onClick={handleGoogleSignIn}
    >
      Sign in with Google
    </Button>
  );
}
