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
        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <button
            aria-label="Опубликовать"
            onClick={openDialog}
            className="w-full h-full flex items-center justify-center rounded-full"
            type="button"
          >
            <DockIcon>
              <Plus className="h-5 w-5" />
            </DockIcon>
            <DockLabel>Опубликовать</DockLabel>
          </button>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/" aria-label="Home" tabIndex={-1}>
            <DockIcon>
              <Home className="h-5 w-5" />
            </DockIcon>
            <DockLabel>Home</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/search" aria-label="Search" tabIndex={-1}>
            <DockIcon>
              <Search className="h-5 w-5" />
            </DockIcon>
            <DockLabel>Search</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/bookmarks" aria-label="Bookmarks" tabIndex={-1}>
            <DockIcon>
              <Bookmark className="h-5 w-5" />
            </DockIcon>
            <DockLabel>Bookmarks</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/notifications" aria-label="Notifications" tabIndex={-1}>
            <div className="relative">
              <DockIcon>
                <Bell className="h-5 w-5" />
              </DockIcon>
              {!!notificationsData.unreadCount && (
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-black" />
              )}
            </div>
            <DockLabel>Notifications</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/messages" aria-label="Messages" tabIndex={-1}>
            <div className="relative">
              <DockIcon>
                <MessageCircle className="h-5 w-5" />
              </DockIcon>
              {!!messagesData.unreadCount && (
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-black" />
              )}
            </div>
            <DockLabel>Messages</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <button
            aria-label="Сменить тему"
            onClick={toggleTheme}
            className="w-full h-full flex items-center justify-center rounded-full"
            type="button"
          >
            <DockIcon>
              {mounted && (
                theme === "dark"
                  ? <Sun className="h-5 w-5" />
                  : <Moon className="h-5 w-5" />
              )}
            </DockIcon>
            <DockLabel>
              {mounted ? (theme === "dark" ? "Светлая" : "Тёмная") : "Тема"}
            </DockLabel>
          </button>
        </DockItem>

        {/* Аватар: DockIcon не даём сжиматься уже 28px по X */}
        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link
            href={user?.username ? `/users/${user.username}` : "/profile"}
            aria-label="Profile"
            tabIndex={-1}
            className="w-full h-full flex items-center justify-center rounded-full"
          >
            <DockIcon className="min-w-[28px] h-[28px] flex items-center justify-center">
              <img
                src={avatarSrc}
                alt="User avatar"
                className="h-[28px] w-[28px] rounded-full object-cover"
              />
            </DockIcon>
            <DockLabel>Profile</DockLabel>
          </Link>
        </DockItem>
      </Dock>
    </div>
  );
}
