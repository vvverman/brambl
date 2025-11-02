import { validateRequest } from "@/auth";
import { Button } from "@/components/ui/button";
import UserButton from "@/components/UserButton";
import prisma from "@/lib/prisma";
import { Bookmark, Home, Pen } from "lucide-react";
import Link from "next/link";
import MessagesButton from "./MessagesButton";
import NotificationsButton from "./NotificationsButton";

interface MenuBarProps {
  className?: string;
}

export default async function MenuBar({ className }: MenuBarProps) {
  const { user } = await validateRequest();

  if (!user) return null;

  const unreadNotificationsCount = await prisma.notification.count({
    where: {
      recipientId: user.id,
      read: false,
    },
  });

  return (
    <div className={className}>
      {/* User Profile Section */}
      <div className="mb-3 flex items-center gap-3 rounded-full bg-gray-900 p-2 sm:mb-5 sm:rounded-2xl sm:bg-transparent sm:p-0">
        <UserButton />
        <div className="hidden flex-col sm:flex">
          <span className="font-bold">{user.displayName}</span>
          <span className="text-sm text-gray-500">@{user.username}</span>
        </div>
      </div>

      {/* Publish Button */}
      <Button className="w-full rounded-full text-white hover:opacity-90 sm:mb-5" style={{backgroundColor: "#2107BE"}}>
        <Pen className="mr-2 size-4" />
        <span className="hidden lg:inline">Опубликовать</span>
      </Button>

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
        initialState={{ unreadCount: unreadNotificationsCount }}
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
