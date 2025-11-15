import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import SessionProvider from "./SessionProvider";
import MobileNavigation from "@/components/navigation/MobileNavigation";
import { PostCreationProvider } from "@/context/PostCreationContext";
import PostEditorDialog from "@/components/posts/editor/PostEditorDialog";
import DockMenu from '@/components/ui/DockMenu';
import { Toaster } from "sonner";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await validateRequest();

  if (!session.user) redirect("/login");

  if (!session.user.profileCompleted) {
    redirect("/setup-profile");
  }

  return (
    <SessionProvider value={session}>
      <PostCreationProvider session={session}>
        {/* Десктоп */}
        <div className="hidden sm:flex min-h-screen">
          <main className="flex-1">{children}<DockMenu /></main>
        </div>
        {/* Мобильная версия */}
        <div className="sm:hidden">
          <MobileNavigation>
            {children}
          </MobileNavigation>
        </div>
        {/* Глобальный диалог создания поста */}
        <PostEditorDialog />
        <Toaster position="top-center" richColors />
      </PostCreationProvider>
    </SessionProvider>
  );
}
