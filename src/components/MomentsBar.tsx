"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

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

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

export default function MomentsBar() {
  const router = useRouter();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/moments/feed?limitUsers=30", {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("Failed to load moments feed");
        }
        const data = (await res.json()) as { items?: FeedItem[] };
        if (!cancelled) {
          setItems(data.items ?? []);
        }
      } catch {
        if (!cancelled) {
          setItems([]);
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
      <div className="w-full">
        <div className="flex items-center gap-3 overflow-x-auto py-3 px-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center gap-1 animate-pulse flex-none"
            >
              <div className="rounded-full p-[3px] border-[4px] border-muted">
                <Avatar className="h-[72px] w-[72px]">
                  <AvatarFallback />
                </Avatar>
              </div>
              <span className="max-w-16 h-3 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!items.length) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 overflow-x-auto py-3 px-2">
        {items.map((item) => {
          const label =
            item.displayName ||
            item.username ||
            `user-${item.userId.slice(0, 4)}`;

          const ringClass = item.hasUnseen
            ? "p-[3px] border-[4px] border-primary"
            : "p-[2px] border-[2px] border-border";

          const handleClick = () => {
            router.push(`/moments/${item.userId}`);
          };

          return (
            <button
              key={item.userId}
              type="button"
              onClick={handleClick}
              className={cn(
                "flex flex-col items-center gap-1 focus:outline-none",
                "flex-none"
              )}
            >
              <div
                className={cn(
                  "rounded-full transition-colors",
                  ringClass
                )}
              >
                <Avatar className="h-[72px] w-[72px]">
                  {item.avatarUrl && (
                    <AvatarImage src={item.avatarUrl} alt={label} />
                  )}
                  <AvatarFallback className="text-xs font-medium">
                    {getInitials(label)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <span className="max-w-16 truncate text-[11px] text-foreground/80">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
