import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import { ReactNode } from "react";
import MenuBar from "@/app/(main)/Sidebar";
import SessionProvider from "@/app/(main)/SessionProvider";

export default async function MessagesLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await validateRequest();

  if (!session.user) redirect("/login");

  return (
    <SessionProvider value={session}>
      <div className="flex min-h-screen flex-col">
        <div className="mx-auto flex w-full max-w-7xl grow gap-5 p-5">
          <MenuBar className="sticky top-5 hidden h-fit flex-none space-y-3 rounded-2xl bg-transparent px-5 py-5 shadow-sm sm:block lg:px-5 xl:w-80" />
          <div className="flex-1">
            {children}
          </div>
        </div>
        <MenuBar className="sticky bottom-0 flex w-full justify-center gap-5 border-t border-borderstroke bg-transparent p-3 sm:hidden" />
      </div>
    </SessionProvider>
  );
}
