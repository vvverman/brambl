"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bell, Bookmark, Settings } from "@/components/icons/lucide-animated";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import kyInstance from "@/lib/ky";
import type { NotificationCountInfo } from "@/lib/types";

type Category = {
  id: string;
  name: string;
};

type MainTopNavProps = {
  favoriteCategories: Category[];
  otherCategories: Category[];
  onChangeTab?: (value: string) => void;
};

const baseItemClasses =
  "inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap";
const inactiveItemClasses =
  "text-muted-foreground hover:text-foreground hover:bg-muted";
const activeItemClasses =
  "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]";

function VerticalDivider() {
  return (
    <div className="mx-2 flex h-8 items-stretch">
      <div className="w-px flex-1 bg-border/40" />
    </div>
  );
}

export function MainTopNav({
  favoriteCategories,
  otherCategories,
  onChangeTab,
}: MainTopNavProps) {
  const pathname = usePathname();
  const [active, setActive] = useState<string>("for-you");
  const [maxRandom, setMaxRandom] = useState<number>(10);
  const navRef = useRef<HTMLDivElement | null>(null);

  const { data: notificationsData } = useQuery({
    queryKey: ["unread-notification-count"],
    queryFn: () =>
      kyInstance
        .get("/api/notifications/unread-count")
        .json<NotificationCountInfo>(),
    initialData: { unreadCount: 0 },
    refetchInterval: 60 * 1000,
  });

  const handleChange = (value: string) => {
    setActive(value);
    onChangeTab?.(value);
  };

  const topFiveFavorites = favoriteCategories.slice(0, 5);

  const randomOther = useMemo(() => {
    const limit = Math.min(maxRandom, 10);
    return otherCategories.slice(0, Math.max(0, limit));
  }, [otherCategories, maxRandom]);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const checkFit = () => {
      if (!el) return;

      const hasOverflow = el.scrollWidth > el.clientWidth;

      setMaxRandom((current) => {
        if (hasOverflow && current > 0) {
          return current - 1;
        }
        if (!hasOverflow && current < 10 && current < otherCategories.length) {
          return current + 1;
        }
        return current;
      });
    };

    checkFit();

    const observer = new ResizeObserver(() => {
      checkFit();
    });

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [otherCategories.length]);

  // Показываем верхнюю панель и на /, и на /notifications,
  // чтобы при открытии всплывашки она не исчезала.
  const isHome = pathname === "/" || pathname === "/notifications";
  if (!isHome) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="flex h-14 w-full items-center gap-3 px-4">
        {/* Левый блок: логотип */}
        <div className="flex h-full items-center">
          <span className="text-base font-semibold tracking-tight">
            BRAMBL
          </span>
        </div>

        <VerticalDivider />

        {/* Центральная зона: вкладки + категории + закладки + шестерёнка */}
        <nav
          ref={navRef}
          className="flex flex-1 items-center gap-2 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => handleChange("for-you")}
            className={cn(
              baseItemClasses,
              active === "for-you" ? activeItemClasses : inactiveItemClasses,
            )}
          >
            Для вас
          </button>

          <button
            type="button"
            onClick={() => handleChange("subscriptions")}
            className={cn(
              baseItemClasses,
              active === "subscriptions"
                ? activeItemClasses
                : inactiveItemClasses,
            )}
          >
            Подписки
          </button>

          <VerticalDivider />

          {topFiveFavorites.map((category) => {
            const value = `favorite:${category.id}`;
            const isActive = active === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleChange(value)}
                className={cn(
                  baseItemClasses,
                  "text-xs",
                  isActive ? activeItemClasses : inactiveItemClasses,
                )}
              >
                {category.name}
              </button>
            );
          })}

          {randomOther.map((category) => {
            const value = `other:${category.id}`;
            const isActive = active === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleChange(value)}
                className={cn(
                  baseItemClasses,
                  "text-xs",
                  isActive ? activeItemClasses : inactiveItemClasses,
                )}
              >
                {category.name}
              </button>
            );
          })}

          {/* Закладки перед шестерёнкой */}
          <Link
            href="/bookmarks"
            aria-label="Закладки"
            className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bookmark
              size={20}
              className="h-5 w-5 transition-transform duration-150"
            />
          </Link>

          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Настройки"
          >
            <Settings
              size={20}
              className="h-5 w-5 transition-transform duration-150"
            />
          </button>
        </nav>

        <VerticalDivider />

        {/* Правый блок: уведомления */}
        <div className="ml-auto flex h-full items-center">
          <Link
            href="/notifications"
            aria-label="Уведомления"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bell
              size={20}
              className="h-5 w-5 transition-transform duration-150"
            />
            {!!notificationsData.unreadCount && (
              <span className="pointer-events-none absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-background" />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
