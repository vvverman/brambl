'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { Dock, DockItem, DockIcon, DockLabel } from '@/components/ui/shadcn-io/dock';
import {
  Home,
  Search,
  MessageCircle,
  Plus,
} from '@/components/icons/lucide-animated';
import { useSession } from '@/app/(main)/SessionProvider';
import { usePostCreation } from '@/context/PostCreationContext';
import kyInstance from '@/lib/ky';
import { MessageCountInfo } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from "next-themes";
import avatarPlaceholder from "@/assets/avatar-placeholder.png";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { authClient } from "@/auth-client";

type ProfileType = "PERSONAL" | "DATING" | "CRAFTSMAN" | "BUSINESS";

interface CreatedProfileResponse {
  profile: {
    id: string;
    type: ProfileType;
  };
}

interface ProfilesResponse {
  profiles: {
    id: string;
    type: ProfileType;
  }[];
}

export default function DockMenu() {
  const { user } = useSession();
  const { openDialogForType } = usePostCreation();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [addProfileDialogOpen, setAddProfileDialogOpen] = useState(false);
  const [isCreatingProfile, setIsCreatingProfile] = useState<ProfileType | null>(null);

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

  const { data: profilesData } = useQuery({
    queryKey: ['profiles-summary'],
    queryFn: () =>
      kyInstance.get('/api/profiles').json<ProfilesResponse>(),
    enabled: !!user,
  });

  const hasDatingProfile = !!profilesData?.profiles?.some(
    (p) => p.type === "DATING",
  );

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const avatarUrl =
    user && 'avatarUrl' in user
      ? ((user as any).avatarUrl as string | null | undefined)
      : null;

  const avatarSrc =
    avatarUrl && avatarUrl.length > 0
      ? avatarUrl
      : (avatarPlaceholder as any).src;

  const profileHref =
    user?.username ? `/@${user.username}` : "/profile";

  const datingProfileHref =
    user?.username ? `/date/${user.username}` : "/date";

  const dockMagnification = profileMenuOpen ? 0 : 80;
  const dockDistance = profileMenuOpen ? 0 : 150;

  const focusReset =
    "outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0";

  async function handleCreateProfile(type: ProfileType) {
    if (!user || isCreatingProfile) return;

    try {
      setIsCreatingProfile(type);

      if (type === "DATING") {
        const res = await kyInstance
          .post("/api/profiles", {
            json: {
              type: "DATING",
            },
          })
          .json<CreatedProfileResponse>();

        setAddProfileDialogOpen(false);

        router.push(`/date/setup/${res.profile.id}`);
        router.refresh();
        return;
      }

      if (type === "CRAFTSMAN") {
        await kyInstance
          .post("/api/profiles", {
            json: {
              type: "CRAFTSMAN",
            },
          })
          .json<CreatedProfileResponse>();

        setAddProfileDialogOpen(false);
        return;
      }

      if (type === "BUSINESS") {
        await kyInstance
          .post("/api/profiles", {
            json: {
              type: "BUSINESS",
              businessSubtype: "PLACE",
              name: "Новый бизнес",
            },
          })
          .json<CreatedProfileResponse>();

        setAddProfileDialogOpen(false);
        return;
      }
    } catch (error) {
      console.error("Ошибка создания профайла:", error);
    } finally {
      setIsCreatingProfile(null);
    }
  }

  return (
    <div className="hidden sm:block fixed bottom-0 left-1/2 max-w-4xl w-full -translate-x-1/2 px-4 pb-4 z-50">
      <Dock
        magnification={dockMagnification}
        distance={dockDistance}
        panelHeight={64}
        className="bg-white/30 dark:bg-neutral-900/30 backdrop-blur-md rounded-full shadow-lg px-4"
      >
        {/* Домик */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link
            href="/"
            aria-label="Home"
            tabIndex={-1}
            className={`flex h-full w-full items-center justify-center rounded-full ${focusReset}`}
          >
            <DockIcon>
              <Home
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Home</DockLabel>
          </Link>
        </DockItem>

        {/* Поиск */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link
            href="/search"
            aria-label="Search"
            tabIndex={-1}
            className={`flex h-full w-full items-center justify-center rounded-full ${focusReset}`}
          >
            <DockIcon>
              <Search
                size={24}
                className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
              />
            </DockIcon>
            <DockLabel>Search</DockLabel>
          </Link>
        </DockItem>

        {/* Плюс (опубликовать) — "Пост", "Момент", "Клип" и "Круг" */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Создать пост"
                className={`flex h-full w-full items-center justify-center rounded-full ${focusReset}`}
              >
                <DockIcon>
                  <Plus
                    size={24}
                    className="h-6 w-6 transition-transform duration-150 group-hover:scale-[1.1667]"
                  />
                </DockIcon>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="center"
              className="w-auto min-w-0 rounded-xl border border-border bg-[hsl(var(--popover))] text-[hsl(var(--popover-foreground))] px-1 py-1"
            >
              <DropdownMenuItem
                className="justify-center text-center"
                onClick={() => openDialogForType("PHOTO")}
              >
                Пост
              </DropdownMenuItem>
              <DropdownMenuItem
                className="justify-center text-center"
                onClick={() => openDialogForType("MOMENT")}
              >
                Момент
              </DropdownMenuItem>
              <DropdownMenuItem
                className="justify-center text-center"
                onClick={() => openDialogForType("CLIP")}
              >
                Клип
              </DropdownMenuItem>
              <DropdownMenuItem
                className="justify-center text-center"
                onClick={() => openDialogForType("CIRCLE")}
              >
                Круг
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DockItem>

        {/* Сообщения */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <Link
            href="/messages"
            aria-label="Messages"
            tabIndex={-1}
            className={`flex h-full w-full items-center justify-center rounded-full ${focusReset}`}
          >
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

        {/* Профиль: клик по аватарке -> меню */}
        <DockItem className="group aspect-square rounded-full flex items-center justify-center">
          <DropdownMenu
            open={profileMenuOpen}
            onOpenChange={setProfileMenuOpen}
          >
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Профиль и настройки"
                className={`flex h-full w-full items-center justify-center rounded-full ${focusReset}`}
              >
                <DockIcon className="flex items-center justify-center">
                  <div className="h-6 w-6 min-h-[24px] min-w-[24px] overflow-hidden rounded-full">
                    <img
                      src={avatarSrc}
                      alt="User avatar"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </DockIcon>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="end"
              className="w-auto min-w-0 rounded-xl border border-border bg-[hsl(var(--popover))] text-[hsl(var(--popover-foreground))] px-1 py-1"
            >
              <DropdownMenuItem asChild>
                <Link href={profileHref} className="w-full">
                  Основной профайл
                </Link>
              </DropdownMenuItem>

              {hasDatingProfile && (
                <DropdownMenuItem asChild>
                  <Link href={datingProfileHref} className="w-full">
                    Профайл для знакомств
                  </Link>
                </DropdownMenuItem>
              )}

              <DropdownMenuItem asChild>
                <Link href="/bookmarks" className="w-full">
                  Избранное
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setProfileMenuOpen(false);
                  setAddProfileDialogOpen(true);
                }}
              >
                Добавить профайл
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleTheme();
                }}
              >
                {mounted
                  ? theme === "dark"
                    ? "Светлая тема"
                    : "Тёмная тема"
                  : "Тема"}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="text-destructive focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void authClient.signOut();
                }}
              >
                Выйти
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DockItem>
      </Dock>

      {/* Большая всплывашка выбора типа профиля */}
      <Dialog open={addProfileDialogOpen} onOpenChange={setAddProfileDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Добавить новый профайл</DialogTitle>
            <DialogDescription>
              Выбери, в каком формате ты хочешь представиться в Brambl. Каждый тип профайла — это отдельная роль со своей анкетой.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {/* Дейтинг-профайл */}
            <button
              type="button"
              onClick={() => handleCreateProfile("DATING")}
              disabled={isCreatingProfile === "DATING"}
              className="flex h-full flex-col items-start justify-between rounded-xl border bg-muted/40 p-4 text-left transition hover:border-primary hover:bg-muted disabled:opacity-60"
            >
              <div>
                <div className="mb-1 text-sm font-semibold">
                  Профайл для знакомств
                </div>
                <div className="text-xs text-muted-foreground">
                  Отдельная анкета для людей, где можно честно указать, кого и что ты ищешь, не смешивая это с обычной соцсетевой жизнью.
                </div>
              </div>
              <div className="mt-3 text-xs font-medium text-primary">
                {isCreatingProfile === "DATING" ? "Создаём..." : "Скоро: анкеты, фильтры и матчинг"}
              </div>
            </button>

            {/* Профайл мастера */}
            <button
              type="button"
              onClick={() => handleCreateProfile("CRAFTSMAN")}
              disabled={isCreatingProfile === "CRAFTSMAN"}
              className="flex h-full flex-col items-start justify-between rounded-xl border bg-muted/40 p-4 text-left transition hover:border-primary hover:bg-muted disabled:opacity-60"
            >
              <div>
                <div className="mb-1 text-sm font-semibold">
                  Профайл мастера
                </div>
                <div className="text-xs text-muted-foreground">
                  Отдельная карточка для твоих услуг: что делаешь, в каком городе, формат работы и примерные цены.
                </div>
              </div>
              <div className="mt-3 text-xs font-medium text-primary">
                {isCreatingProfile === "CRAFTSMAN" ? "Создаём..." : "Скоро: заявки, отзывы и расписание"}
              </div>
            </button>

            {/* Бизнес-профайл */}
            <button
              type="button"
              onClick={() => handleCreateProfile("BUSINESS")}
              disabled={isCreatingProfile === "BUSINESS"}
              className="flex h-full flex-col items-start justify-between rounded-xl border bg-muted/40 p-4 text-left transition hover:border-primary hover:bg-muted disabled:opacity-60"
            >
              <div>
                <div className="mb-1 text-sm font-semibold">
                  Профайл бизнеса
                </div>
                <div className="text-xs text-muted-foreground">
                  Место, магазин, компания или мастерская — отдельный профайл с адресом, контактами, временем работы и ссылками.
                </div>
              </div>
              <div className="mt-3 text-xs font-medium text-primary">
                {isCreatingProfile === "BUSINESS" ? "Создаём..." : "Скоро: витрина, акции и команды"}
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
