"use client";

import { Button } from "@/components/ui/button";
import UserButton from "@/components/UserButton";
import { Bookmark, Home, Search, Users, UserCheck, User } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/app/(main)/SessionProvider";
import { usePostCreation } from "@/context/PostCreationContext";
import MessagesButton from "./MessagesButton";
import NotificationsButton from "./NotificationsButton";

interface MenuBarProps {
  className?: string;
}

export default function Sidebar({ className }: MenuBarProps) {
  const { user } = useSession();
  const { openDialog } = usePostCreation();

  return (
    <div className={className}>
      <div className="mb-3 flex items-center gap-3 rounded-full bg-gray-900 p-2 sm:mb-5 sm:rounded-2xl sm:bg-transparent sm:p-0">
        <UserButton />
        <div className="hidden flex-col sm:flex">
          <span className="font-bold">{user.displayName}</span>
          <span className="text-sm text-gray-500">@{user.username}</span>
        </div>
      </div>

      <button
        onClick={openDialog}
        className="w-full rounded-full bg-accent text-white hover:opacity-90 px-4 py-2 font-semibold mb-4"
      >
        Опубликовать
      </button>

      <Button variant="ghost" className="flex items-center justify-start gap-3" title="Home" asChild>
        <Link href="/"><Home /><span className="hidden lg:inline">Home</span></Link>
      </Button>
      <Button variant="ghost" className="flex items-center justify-start gap-3" title="Search" asChild>
        <Link href="/search"><Search /><span className="hidden lg:inline">Search</span></Link>
      </Button>
      <MessagesButton initialState={{ unreadCount: 0 }} />
      <Button variant="ghost" className="flex items-center justify-start gap-3" title="Communities" asChild>
        <Link href="/communities"><Users /><span className="hidden lg:inline">Communities</span></Link>
      </Button>
      <Button variant="ghost" className="flex items-center justify-start gap-3" title="Friends" asChild>
        <Link href="/friends"><UserCheck /><span className="hidden lg:inline">Friends</span></Link>
      </Button>
      <NotificationsButton initialState={{ unreadCount: 0 }} />
      <Button variant="ghost" className="flex items-center justify-start gap-3" title="Bookmarks" asChild>
        <Link href="/bookmarks"><Bookmark /><span className="hidden lg:inline">Bookmarks</span></Link>
      </Button>
      {user && (
        <Button variant="ghost" className="flex items-center justify-start gap-3" title="Profile" asChild>
          <Link href={`/users/${user.username}`}><User /><span className="hidden lg:inline">Profile</span></Link>
        </Button>
      )}
    </div>
  );
}
