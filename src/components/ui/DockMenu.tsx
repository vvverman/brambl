'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dock, DockItem, DockIcon, DockLabel } from '@/components/ui/shadcn-io/dock';
import {
  Home,
  Search,
  Bookmark,
  Bell,
  MessageCircle,
  Plus,
  Sun,
  Moon,
} from '@/components/icons/lucide-animated';
import { useSession } from '@/app/(main)/SessionProvider';
import { usePostCreation } from '@/context/PostCreationContext';
import kyInstance from '@/lib/ky';
import { MessageCountInfo, NotificationCountInfo } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from "next-themes";
import avatarPlaceholder from "@/assets/avatar-placeholder.png";

export default function DockMenu() {
  const { user } = useSession();
  const { openDialog } = usePostCreation();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: messagesData } = useQuery({
    queryKey: ['unread-messages-count'],
    queryFn: () =>
      kyInstance.get('/api/messages/unread-count').json<MessageCountInfo>(),
    initialData: { unreadCount: 0 },
    refetchInterval: 60 * 1000,
  });

  const { data: notificationsData } = useQuery({
    queryKey: ['unread-notification-count'],
    queryFn: () =>
      kyInstance
        .get('/api/notifications/unread-count')
        .json<NotificationCountInfo>(),
    initialData: { unreadCount: 0 },
    refetchInterval: 60 * 1000,
  });

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const avatarUrl =
    user && 'avatarUrl' in user
      ? ((user as any).avatarUrl as string | null | undefined)
      : null;

  const avatarSrc =
    avatarUrl && avatarUrl.length > 0
      ? avatarUrl
      : (avatarPlaceholder as any).src;

  return (
    <div className="hidden sm:block fixed bottom-0 left-1/2 max-w-4xl w-full -translate-x-1/2 px-4 pb-4 z-50">
      <Dock
        magnification={80}
        distance={150}
        panelHeight={64}
        className="bg-white/30 dark:bg-neutral-900/30 backdrop-blur-md rounded-full shadow-lg px-4"
      >
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <button
            aria-label="Опубликовать"
            onClick={openDialog}
            className="w-full h-full flex items-center justify-center rounded-full"
            type="button"
          >
            <DockIcon>
              <Plus
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Опубликовать</DockLabel>
          </button>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link href="/" aria-label="Home" tabIndex={-1}>
            <DockIcon>
              <Home
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Home</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link href="/search" aria-label="Search" tabIndex={-1}>
            <DockIcon>
              <Search
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Search</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link href="/bookmarks" aria-label="Bookmarks" tabIndex={-1}>
            <DockIcon>
              <Bookmark
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Bookmarks</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link href="/notifications" aria-label="Notifications" tabIndex={-1}>
            <div className="relative flex h-full w-full items-center justify-center">
              <DockIcon>
                <Bell
                  size={24}
                  className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
                />
              </DockIcon>
              {!!notificationsData.unreadCount && (
                <span className="pointer-events-none absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-black" />
              )}
            </div>
            <DockLabel>Notifications</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link href="/messages" aria-label="Messages" tabIndex={-1}>
            <div className="relative flex h-full w-full items-center justify-center">
              <DockIcon>
                <MessageCircle
                  size={24}
                  className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
                />
              </DockIcon>
              {!!messagesData.unreadCount && (
                <span className="pointer-events-none absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-black" />
              )}
            </div>
            <DockLabel>Messages</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <button
            aria-label="Сменить тему"
            onClick={toggleTheme}
            className="w-full h-full flex items-center justify-center rounded-full"
            type="button"
          >
            <DockIcon>
              {mounted && (
                theme === "dark" ? (
                  <Sun
                    size={24}
                    className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
                  />
                ) : (
                  <Moon
                    size={24}
                    className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
                  />
                )
              )}
            </DockIcon>
            <DockLabel>
              {mounted ? (theme === "dark" ? "Светлая" : "Тёмная") : "Тема"}
            </DockLabel>
          </button>
        </DockItem>

        {/* Аватар: 24×24 по умолчанию, 28×28 при наведении, без сплющивания */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link
            href={user?.username ? `/users/${user.username}` : "/profile"}
            aria-label="Profile"
            tabIndex={-1}
            className="w-full h-full flex items-center justify-center rounded-full"
          >
            <DockIcon className="flex items-center justify-center">
              <div className="w-6 h-6 min-w-[24px] min-h-[24px] rounded-full overflow-hidden transition-transform duration-150 group-hover:scale-[1.1667]">
                <img
                  src={avatarSrc}
                  alt="User avatar"
                  className="w-full h-full object-cover"
                />
              </div>
            </DockIcon>
            <DockLabel>Profile</DockLabel>
          </Link>
        </DockItem>
      </Dock>
    </div>
  );
}
