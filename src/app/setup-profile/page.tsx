import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import SetupProfileForm from "./SetupProfileForm";

export default async function SetupProfilePage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  // Если профиль уже заполнен — редирект на главную
  if (user.profileCompleted) {
    redirect("/");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 p-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Setup Your Profile</h1>
          <p className="text-muted-foreground">
            Please complete your profile to continue
          </p>
        </div>
        <SetupProfileForm 
          initialUsername={user.username || ""}
          initialDisplayName={user.displayName || ""}
        />
      </div>
    </div>
  );
}
