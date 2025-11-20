import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import SetupProfileForm from "./SetupProfileForm";
import prisma from "@/lib/prisma";

export default async function SetupProfilePage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  // Если профиль уже заполнен — редирект на главную
  if (user.profileCompleted) {
    redirect("/");
  }

  // Все категории постов для выбора любимых тем
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="w-full max-w-3xl space-y-6 p-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Настройка профиля</h1>
          <p className="text-sm text-muted-foreground">
            Укажите имя и выберите 5 любимых тем — по ним будет собираться лента «Для вас».
          </p>
        </div>

        <SetupProfileForm
          initialUsername={user.username || ""}
          initialDisplayName={user.displayName || ""}
          categories={categories}
        />
      </div>
    </div>
  );
}
