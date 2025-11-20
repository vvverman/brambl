import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import SetupProfileForm from "./SetupProfileForm";
import prisma from "@/lib/prisma";

export default async function SetupProfilePage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  if (user.profileCompleted) {
    redirect("/");
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="w-full max-w-3xl p-6">
        <SetupProfileForm
          initialUsername={user.username || ""}
          initialDisplayName={user.displayName || ""}
          categories={categories}
        />
      </div>
    </div>
  );
}
