"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, MessageCircle, User } from "@/components/icons/lucide-animated";
import { cn } from "@/lib/utils";
import { useSession } from "@/app/(main)/SessionProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useSession();

  const profileHref = user ? `/@${user.username}` : "/profile";

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-background/80 backdrop-blur-sm sm:flex sm:flex-col">
      <div className="flex h-14 items-center px-4">
        <span className="text-base font-semibold tracking-tight">BRAMBL</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-2 py-3">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted",
            pathname === "/" && "bg-muted text-foreground",
          )}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </Link>
        <Link
          href="/search"
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted",
            pathname === "/search" && "bg-muted text-foreground",
          )}
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </Link>
        <Link
          href="/messages"
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted",
            pathname.startsWith("/messages") && "bg-muted text-foreground",
          )}
        >
          <MessageCircle className="h-4 w-4" />
          <span>Messages</span>
        </Link>
        <Link
          href={profileHref}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted",
            (pathname.startsWith("/@") || pathname.startsWith("/users/")) &&
              "bg-muted text-foreground",
          )}
        >
          <User className="h-4 w-4" />
          <span className="hidden lg:inline">Profile</span>
        </Link>
      </nav>
    </aside>
  );
}
