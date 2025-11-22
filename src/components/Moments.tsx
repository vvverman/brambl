"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type FeedItem = {
  userId: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  lastMoment: {
    id: string;
    mediaUrl: string;
    mediaType: "IMAGE" | "VIDEO";
    text: string | null;
    createdAt: string;
    durationMs: number | null;
  };
  hasUnseen: boolean;
};

export default function Moments() {
  const router = useRouter();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/moments/feed?limitUsers=30", {
          cache: "no-store",
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Не удалось загрузить моменты");
        }
        const data = (await res.json()) as { items?: FeedItem[] };
        if (!cancelled) {
          setItems(data.items ?? []);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Неизвестная ошибка при загрузке моментов",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading && !items.length) {
    return (
      <div className="w-full px-4 py-3 flex gap-3 overflow-x-auto">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center gap-1 animate-pulse"
          >
            <div className="w-14 h-14 rounded-full bg-muted" />
            <div className="w-10 h-2 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div className="w-full px-4 py-3 text-xs text-destructive">
        Ошибка загрузки моментов: {error}
      </div>
    );
  }

  if (!items.length) {
    return null;
  }

  return (
    <div className="w-full px-4 py-3 overflow-x-auto">
      <div className="flex items-center gap-4">
        {items.map((item) => {
          const label =
            item.displayName ||
            item.username ||
            `user-${item.userId.slice(0, 4)}`;

          const targetUrl = item.username
            ? `/@${item.username}/moments`
            : `/moments/${item.userId}`;

          const ringClass = item.hasUnseen
            ? "ring-2 ring-primary"
            : "ring-1 ring-muted-foreground/40";

          return (
            <button
              key={item.userId}
              type="button"
              onClick={() => router.push(targetUrl)}
              className="flex flex-col items-center gap-1 min-w-[56px]"
            >
              <div
                className={`w-14 h-14 rounded-full ${ringClass} p-[2px] flex items-center justify-center transition-transform hover:scale-105`}
              >
                {item.avatarUrl ? (
                  <img
                    src={item.avatarUrl}
                    alt={label}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground">
                    {label.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="max-w-[64px] truncate text-xs text-foreground/80">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
