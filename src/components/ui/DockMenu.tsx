'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dock, DockItem, DockIcon, DockLabel } from '@/components/ui/shadcn-io/dock';
import { Home, Search, Bookmark, Users, UserCheck, User, Bell, MessageCircle, PlusCircle, Sun, Moon } from 'lucide-react';
import { useSession } from '@/app/(main)/SessionProvider';
import { usePostCreation } from '@/context/PostCreationContext';
import kyInstance from '@/lib/ky';
import { MessageCountInfo, NotificationCountInfo } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from "next-themes";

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
              <PlusCircle className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Опубликовать</DockLabel>
          </button>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/" aria-label="Home" tabIndex={-1}>
            <DockIcon>
              <Home className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Home</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/search" aria-label="Search" tabIndex={-1}>
            <DockIcon>
              <Search className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Search</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/bookmarks" aria-label="Bookmarks" tabIndex={-1}>
            <DockIcon>
              <Bookmark className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Bookmarks</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/followers" aria-label="Followers" tabIndex={-1}>
            <DockIcon>
              <UserCheck className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Followers</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href={`/users/${user?.username}`} aria-label="Profile" tabIndex={-1}>
            <DockIcon>
              <User className="h-6 w-6 scale-125" />
            </DockIcon>
            <DockLabel>Profile</DockLabel>
          </Link>
        </DockItem>

        <DockItem className="aspect-square rounded-full flex items-center justify-center">
          <Link href="/notifications" aria-label="Notifications" tabIndex={-1}>
            <div className="relative">
              <DockIcon>
                <Bell className="h-6 w-6 scale-125" />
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
                <MessageCircle className="h-6 w-6 scale-125" />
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
                  ? <Sun className="h-6 w-6 scale-125" />
                  : <Moon className="h-6 w-6 scale-125" />
              )}
            </DockIcon>
            <DockLabel>
              {mounted ? (theme === "dark" ? "Светлая" : "Тёмная") : "Тема"}
            </DockLabel>
          </button>
        </DockItem>
      </Dock>
    </div>
  );
}
