import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import SessionProvider from "./SessionProvider";
import MobileNavigation from "@/components/navigation/MobileNavigation";
import { PostCreationProvider } from "@/context/PostCreationContext";
import PostEditorDialog from "@/components/posts/editor/PostEditorDialog";
import DockMenu from "@/components/ui/DockMenu";
import { Toaster } from "sonner";
import prisma from "@/lib/prisma";
import { PostNavigationProvider } from "@/context/PostNavigationContext";
import { MainTopNav } from "@/components/navigation/MainTopNav";

export default async function Layout({
  children,
  notifications,
}: {
  children: React.ReactNode;
  notifications: React.ReactNode;
}) {
  const session = await validateRequest();

  if (!session.user) redirect("/login");

  if (!session.user.profileCompleted) {
    redirect("/setup-profile");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      avatarUrl: true,
      username: true,
    },
  });

  const favoriteCategoriesRaw = await prisma.userFavoriteCategory.findMany({
    where: { userId: session.user.id },
    include: { category: true },
    orderBy: { createdAt: "asc" },
  });

  const favoriteCategories = favoriteCategoriesRaw.map((item) => ({
    id: item.categoryId,
    name: item.category.name,
  }));

  const favoriteCategoryIds = new Set(favoriteCategories.map((c) => c.id));

  const allCategoriesRaw = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const otherCategories = allCategoriesRaw
    .filter((category) => !favoriteCategoryIds.has(category.id))
    .map((category) => ({
      id: category.id,
      name: category.name,
    }));

  const enrichedSession = {
    ...session,
    user: {
      ...session.user,
      avatarUrl: dbUser?.avatarUrl ?? null,
      username: dbUser?.username ?? session.user.username,
    },
  };

  return (
    <SessionProvider value={enrichedSession}>
      <PostCreationProvider session={enrichedSession}>
        <PostNavigationProvider>
          {/* Всё основное приложение, которое будет сдвигаться */}
          <div className="app-shell transition-transform duration-200 ease-out">
            {/* Десктоп */}
            <div className="hidden min-h-screen sm:flex">
              <div className="flex min-h-screen flex-1 flex-col">
                <MainTopNav
                  favoriteCategories={favoriteCategories}
                  otherCategories={otherCategories}
                />
                <main className="flex-1 pt-4">
                  {children}
                  <DockMenu />
                </main>
              </div>
            </div>

            {/* Мобильная версия */}
            <div className="sm:hidden">
              <MobileNavigation>{children}</MobileNavigation>
            </div>

            {/* Глобальный диалог создания поста */}
            <PostEditorDialog />
            <Toaster position="top-center" richColors />
          </div>

          {/* Всплывающие панели (notifications и др.) — не двигаются, поверх */}
          {notifications}
        </PostNavigationProvider>
      </PostCreationProvider>
    </SessionProvider>
  );
}
