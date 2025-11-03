"use client";

import { validateRequest } from "@/auth";
import { Button } from "@/components/ui/button";
import PostEditorDialog from "@/components/posts/editor/PostEditorDialog";
import UserButton from "@/components/UserButton";
import { Bookmark, Home, Search, Users, UserCheck, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import MessagesButton from "./MessagesButton";
import NotificationsButton from "./NotificationsButton";

interface MenuBarProps {
  className?: string;
}

export default function MenuBar({ className }: MenuBarProps) {
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    const getCurrentUser = async () => {
      const res = await fetch("/api/users/me");
      if (res.ok) {
        const user = await res.json();
        setUsername(user.username);
      }
    };
    getCurrentUser();
  }, []);

  return (
    <div className={className}>
      <div className="mb-3 flex items-center gap-3 rounded-full bg-gray-900 p-2 sm:mb-5 sm:rounded-2xl sm:bg-transparent sm:p-0">
        <UserButton />
        <div className="hidden flex-col sm:flex">
          <span className="font-bold">User</span>
          <span className="text-sm text-gray-500">@user</span>
        </div>
      </div>

      <PostEditorDialog />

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
      {username && (
        <Button variant="ghost" className="flex items-center justify-start gap-3" title="Profile" asChild>
          <Link href={`/users/${username}`}><User /><span className="hidden lg:inline">Profile</span></Link>
        </Button>
      )}
    </div>
  );
}
