import { Metadata } from "next";
import GoogleSignInButton from "./google/GoogleSignInButton";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-5">
      <div className="w-full max-w-md space-y-8 text-center">
        <h1 className="text-6xl font-bold">brambl</h1>
        <GoogleSignInButton />
      </div>
    </main>
  );
}
