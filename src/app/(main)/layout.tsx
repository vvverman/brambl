import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import MenuBar from "./MenuBar";
import SessionProvider from "./SessionProvider";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await validateRequest();

  if (!session.user) redirect("/login");

  return (
    <SessionProvider value={session}>
      <div className="flex min-h-screen flex-col">
        <div className="mx-auto flex w-full max-w-7xl grow gap-0 p-0">
          <MenuBar className="sticky top-0 hidden h-screen flex-none space-y-3 border-r border-borderstroke px-5 py-5 sm:block lg:px-5 xl:w-80" />
          
          <div className="flex-1 border-r border-borderstroke">
            {children}
          </div>

          <div className="sticky top-0 hidden h-screen w-80 flex-none space-y-5 p-5 lg:block overflow-y-auto border border-borderstroke rounded-2xl m-5">
            <h2 className="text-xl font-bold">Who to follow</h2>
          </div>
        </div>

        <MenuBar className="sticky bottom-0 flex w-full justify-center gap-5 border-t border-borderstroke bg-transparent p-3 sm:hidden" />
      </div>
    </SessionProvider>
  );
}
