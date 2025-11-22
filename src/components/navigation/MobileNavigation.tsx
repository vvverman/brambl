"use client";

import { Home, Search, Plus, MessageCircle, User } from "@/components/icons/lucide-animated";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { useSession } from "@/app/(main)/SessionProvider";

type MobileNavigationProps = {
  children: ReactNode;
};

export default function MobileNavigation({ children }: MobileNavigationProps) {
  const pathname = usePathname();
  const { user } = useSession();

  const isActive = (href: string) => pathname === href;

  const profileHref = user ? `/@${user.username}` : "/profile";

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">{children}</main>

      <nav className="sticky bottom-0 z-40 border-t bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-md items-center justify-around px-4">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center gap-1 text-xs",
              isActive("/") ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>

          <Link
            href="/search"
            className={cn(
              "flex flex-col items-center gap-1 text-xs",
              isActive("/search") ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </Link>

          <Link
            href="/create"
            className={cn(
              "flex flex-col items-center gap-1 text-xs",
              isActive("/create") ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Plus className="h-5 w-5" />
            <span>Post</span>
          </Link>

          <Link
            href="/messages"
            className={cn(
              "flex flex-col items-center gap-1 text-xs",
              isActive("/messages") ? "text-primary" : "text-muted-foreground",
            )}
          >
            <MessageCircle className="h-5 w-5" />
            <span>Messages</span>
          </Link>

          <Link
            href={profileHref}
            className={cn(
              "flex flex-col items-center gap-1 text-xs",
              pathname.startsWith("/@") || pathname.startsWith("/users/")
                ? "text-primary"
                : "text-muted-foreground",
            )}
          >
            <User className="h-5 w-5" />
            <span>Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
