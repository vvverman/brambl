import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import TrendsSidebar from "@/components/TrendsSidebar";
import MenuBar from "./MenuBar";
import SessionProvider from "./SessionProvider";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await validateRequest();

  if (!session.user) redirect("/login");

  // DEBUG: логируем что приходит

  // Если profileCompleted не заполнен - редирект на setup-profile
  if (!session.user.profileCompleted) {
    redirect("/setup-profile");
  }

  return (
    <SessionProvider value={session}>
      <div className="flex min-h-screen flex-col">
        <div className="mx-auto flex w-full max-w-[1255px] grow gap-0 p-0">
          <MenuBar className="sticky top-0 hidden h-screen flex-none space-y-3 border-r border-borderstroke px-5 py-5 sm:block w-[275px]" />
          
          <div className="w-[600px] border-r border-borderstroke">
            {children}
          </div>

          <div className="w-[350px] px-7">
            <TrendsSidebar />
          </div>
        </div>

        <MenuBar className="sticky bottom-0 flex w-full justify-center gap-5 border-t border-borderstroke bg-transparent p-3 sm:hidden" />
      </div>
    </SessionProvider>
  );
}
