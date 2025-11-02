import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import { ReactNode } from "react";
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
      {children}
    </SessionProvider>
  );
}
