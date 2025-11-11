import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import Sidebar from "./Sidebar";
import SessionProvider from "./SessionProvider";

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
      <div className="flex min-h-screen">
        {/* Sidebar - фиксированная слева */}
        <Sidebar className="sticky top-0 hidden h-screen w-[275px] flex-none  px-5 py-5 sm:block" />
        
        {/* Main - весь остальной контент */}
        <main className="flex-1 pr-5">
          {children}
        </main>

        {/* Mobile menu - внизу на маленьких экранах */}
        <Sidebar className="sticky bottom-0 flex w-full justify-center gap-5 border-t border-borderstroke bg-transparent p-3 sm:hidden" />
      </div>
    </SessionProvider>
  );
}
