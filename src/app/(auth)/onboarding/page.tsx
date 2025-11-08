import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import OnboardingForm from "./OnboardingForm";

export default async function OnboardingPage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  if (user.username) {
    redirect("/");
  }

  return (
    <main className="flex h-screen items-center justify-center p-5">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-card p-10 shadow-2xl">
        <h1 className="text-center text-2xl font-bold">Complete Your Profile</h1>
        <p className="text-center text-muted-foreground">
          Choose a username to continue
        </p>
        <OnboardingForm userId={user.id} />
      </div>
    </main>
  );
}
