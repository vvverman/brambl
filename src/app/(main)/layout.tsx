import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import Sidebar from "./Sidebar";
import SessionProvider from "./SessionProvider";
import MobileNavigation from "@/components/navigation/MobileNavigation";
import { PostCreationProvider } from "@/context/PostCreationContext";
import PostEditorDialog from "@/components/posts/editor/PostEditorDialog";
import DockMenu from '@/components/ui/DockMenu';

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
      <PostCreationProvider>
        {/* Десктоп */}
        <div className="hidden sm:flex min-h-screen">
          <Sidebar className="sticky top-0 h-screen w-[275px] flex-none px-5 py-5" />
          <main className="flex-1 pr-5">
            {children}
            <DockMenu />
          </main>
        </div>
        {/* Мобильная версия */}
        <div className="sm:hidden">
          <MobileNavigation>
            {children}
          </MobileNavigation>
        </div>
        {/* Глобальный диалог создания поста */}
        <PostEditorDialog />
      </PostCreationProvider>
    </SessionProvider>
  );
}
