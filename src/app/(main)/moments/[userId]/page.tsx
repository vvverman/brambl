"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Stories from "react-insta-stories";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type ApiMoment = {
  id: string;
  userId: string;
  mediaUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  text: string | null;
  createdAt: string;
  expiresAt: string | null;
  durationMs: number | null;
};

type StoryItem = {
  momentId: string;
  url: string;
  type: "image" | "video";
  duration?: number;
  seeMore?: (props: { close: () => void }) => JSX.Element | null;
};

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

const STORY_ASPECT = 9 / 16;

export default function MomentsViewer() {
  const { userId } = useParams<{ userId: string }>();
  const router = useRouter();

  const [moments, setMoments] = useState<ApiMoment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 360,
    height: 640,
  });

  const viewedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const updateSize = () => {
      if (typeof window === "undefined") return;
      const vh = window.innerHeight;
      const targetHeight = Math.round(vh * 0.8);
      const targetWidth = Math.round(targetHeight * STORY_ASPECT);
      setSize({ width: targetWidth, height: targetHeight });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    fetch(`/api/moments?userId=${userId}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Не удалось загрузить моменты");
        }
        const data = (await res.json()) as { moments?: ApiMoment[] };
        setMoments(data.moments ?? []);
        setActive(0);
        viewedRef.current.clear();
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error
            ? err.message
            : "Неизвестная ошибка при загрузке моментов",
        );
      })
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    fetch("/api/moments/feed?limitUsers=30")
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Не удалось загрузить фид моментов");
        }
        const data = (await res.json()) as { items?: FeedItem[] };
        setFeedItems(data.items ?? []);
      })
      .catch(() => {
        setFeedItems([]);
      });
  }, []);

  const stories: StoryItem[] = moments.map((m) => {
    const base: StoryItem = {
      momentId: m.id,
      url: m.mediaUrl,
      type: m.mediaType === "VIDEO" ? "video" : "image",
      duration: m.durationMs && m.durationMs > 0 ? m.durationMs : 6000,
    };

    if (m.text) {
      const SeeMoreRedirect = ({ close }: { close: () => void }) => {
        useEffect(() => {
          router.push(`/moments/post/${m.id}`);
          close();
        }, [close]);
        return null;
      };
      base.seeMore = SeeMoreRedirect;
    }

    return base;
  });

  const markViewed = (story: StoryItem) => {
    const momentId = story.momentId;
    if (!momentId) return;
    if (viewedRef.current.has(momentId)) return;
    viewedRef.current.add(momentId);

    fetch(`/api/moments/${encodeURIComponent(momentId)}/view`, {
      method: "POST",
    }).catch(() => {});
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <p>Загружаем моменты...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <p className="text-red-400">Ошибка: {error}</p>
        <Button
          className="mt-5"
          variant="outline"
          onClick={() => window.history.back()}
          type="button"
        >
          Назад
        </Button>
      </div>
    );
  }

  if (!stories.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <p>У этого пользователя нет моментов.</p>
        <Button
          className="mt-5"
          variant="outline"
          onClick={() => window.history.back()}
          type="button"
        >
          Назад
        </Button>
      </div>
    );
  }

  const safeActive = Math.min(active, stories.length - 1);

  const currentIdx = feedItems.findIndex((item) => item.userId === userId);
  const prevAuthor = currentIdx > 0 ? feedItems[currentIdx - 1] : null;
  const nextAuthor =
    currentIdx >= 0 && currentIdx < feedItems.length - 1
      ? feedItems[currentIdx + 1]
      : null;

  const goToAuthor = (target?: FeedItem | null) => {
    if (!target) return;
    router.push(`/moments/${target.userId}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex items-center justify-center">
      <div className="flex items-center justify-center gap-6 w-full max-w-6xl">
        {/* Слева: превью предыдущего автора */}
        <div className="flex flex-col items-center gap-2 w-24">
          {prevAuthor && (
            <div
              className="mt-2 w-full aspect-[9/16] rounded-md overflow-hidden cursor-pointer opacity-80 hover:opacity-100 transition"
              onClick={() => goToAuthor(prevAuthor)}
            >
              {prevAuthor.lastMoment.mediaType === "IMAGE" ? (
                <img
                  src={prevAuthor.lastMoment.mediaUrl}
                  alt={prevAuthor.displayName ?? "prev"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <video
                  src={prevAuthor.lastMoment.mediaUrl}
                  className="h-full w-full object-cover"
                  muted
                  playsInline
                />
              )}
            </div>
          )}
        </div>

        {/* Центральная карточка + стрелки для переключения МОМЕНТОВ текущего автора */}
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon"
            className="bg-white/5 text-white border-white/20 hover:bg-white/15 disabled:opacity-40"
            disabled={safeActive === 0}
            onClick={() => setActive((prev) => Math.max(prev - 1, 0))}
            type="button"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          <div className="flex justify-center items-center">
            <Stories
              stories={stories}
              width={size.width}
              height={size.height}
              defaultInterval={6000}
              loop={false}
              currentIndex={safeActive}
              onStoryStart={(index: number, story: any) => {
                setActive(index);
                markViewed(story as StoryItem);
              }}
              onStoryEnd={(index: number) => {
                const next = Math.min(index + 1, stories.length - 1);
                setActive(next);
              }}
            />
          </div>

          <Button
            variant="outline"
            size="icon"
            className="bg-white/5 text-white border-white/20 hover:bg-white/15 disabled:opacity-40"
            disabled={safeActive === stories.length - 1}
            onClick={() =>
              setActive((prev) => Math.min(prev + 1, stories.length - 1))
            }
            type="button"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>

        {/* Справа: превью следующего автора */}
        <div className="flex flex-col items-center gap-2 w-24">
          {nextAuthor && (
            <div
              className="mt-2 w-full aspect-[9/16] rounded-md overflow-hidden cursor-pointer opacity-80 hover:opacity-100 transition"
              onClick={() => goToAuthor(nextAuthor)}
            >
              {nextAuthor.lastMoment.mediaType === "IMAGE" ? (
                <img
                  src={nextAuthor.lastMoment.mediaUrl}
                  alt={nextAuthor.displayName ?? "next"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <video
                  src={nextAuthor.lastMoment.mediaUrl}
                  className="h-full w-full object-cover"
                  muted
                  playsInline
                />
              )}
            </div>
          )}
        </div>
      </div>

      <Button
        variant="outline"
        size="icon"
        className="absolute top-5 right-5 bg-white/5 text-white border-white/20 hover:bg-red-500/80"
        onClick={() => window.history.back()}
        type="button"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
