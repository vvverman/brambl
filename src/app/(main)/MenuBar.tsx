"use client";

import { validateRequest } from "@/auth";
import { Button } from "@/components/ui/button";
import PostEditorDialog from "@/components/posts/editor/PostEditorDialog";
import UserButton from "@/components/UserButton";
import { Bookmark, Home } from "lucide-react";
import Link from "next/link";
import MessagesButton from "./MessagesButton";
import NotificationsButton from "./NotificationsButton";

interface MenuBarProps {
  className?: string;
}

export default function MenuBar({ className }: MenuBarProps) {
  return (
    <div className={className}>
      {/* User Profile Section */}
      <div className="mb-3 flex items-center gap-3 rounded-full bg-gray-900 p-2 sm:mb-5 sm:rounded-2xl sm:bg-transparent sm:p-0">
        <UserButton />
        <div className="hidden flex-col sm:flex">
          <span className="font-bold">User</span>
          <span className="text-sm text-gray-500">@user</span>
        </div>
      </div>

      {/* Publish Button */}
      <PostEditorDialog />

      {/* Menu Items */}
      <Button
        variant="ghost"
        className="flex items-center justify-start gap-3"
        title="Home"
        asChild
      >
        <Link href="/">
          <Home />
          <span className="hidden lg:inline">Home</span>
        </Link>
      </Button>
      <NotificationsButton
        initialState={{ unreadCount: 0 }}
      />
      <MessagesButton initialState={{ unreadCount: 0 }} />
      <Button
        variant="ghost"
        className="flex items-center justify-start gap-3"
        title="Bookmarks"
        asChild
      >
        <Link href="/bookmarks">
          <Bookmark />
          <span className="hidden lg:inline">Bookmarks</span>
        </Link>
      </Button>
    </div>
  );
}
