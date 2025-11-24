"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PostData, PostType, CircleCrop } from "@/lib/types";
import { normalizePostType } from "@/lib/postType";
import { formatRelativeDate } from "@/lib/utils";
import Link from "next/link";
import Comments from "../comments/Comments";
import PostMediaGalleryCard from "./PostMediaGalleryCard";
import { usePostNavigation } from "@/context/PostNavigationContext";
import PostContextMenu from "./PostContextMenu";
import PostCardLastComment from "./PostCardLastComment";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

/** Глобальный контроллер: одновременно могут играть не больше maxPlaying клипов */
type ClipEntry = {
  id: number;
  video: HTMLVideoElement;
  setIsPlaying: (v: boolean) => void;
};

let nextClipId = 1;

const clipController = {
  maxPlaying: 2,
  entries: new Map<number, ClipEntry>(),

  register(id: number, video: HTMLVideoElement, setIsPlaying: (v: boolean) => void) {
    this.entries.set(id, { id, video, setIsPlaying });
  },

  unregister(id: number) {
    const entry = this.entries.get(id);
    if (entry) {
      entry.video.pause();
      entry.setIsPlaying(false);
      this.entries.delete(id);
    }
  },

  requestPlay(id: number) {
    const entry = this.entries.get(id);
    if (!entry) return;

    const playing = Array.from(this.entries.values()).filter(
      (e) => !e.video.paused && !e.video.ended,
    );

    // Если уже есть этот клип в playing и их не больше max, ничего не делаем
    if (playing.find((e) => e.id === id) && playing.length <= this.maxPlaying) {
      return;
    }

    // Если лимит превышен — останавливаем самый «старый» играющий (первый в списке)
    if (!playing.find((e) => e.id === id) && playing.length >= this.maxPlaying) {
      const toPause = playing[0];
      toPause.video.pause();
      toPause.setIsPlaying(false);
    }

    entry.video
      .play()
      .then(() => {
        entry.setIsPlaying(true);
      })
      .catch(() => {
        entry.setIsPlaying(false);
      });
  },

  pause(id: number) {
    const entry = this.entries.get(id);
    if (!entry) return;
    entry.video.pause();
    entry.setIsPlaying(false);
  },
};

interface PostCardProps {
  post: PostData;
  collectionKey?: string;
  postIds?: string[];
  originUrl?: string | null;
}

function ClipPreview({
  src,
  aspectRatio = "VERTICAL_9_16",
  shape = "rect",
  circleCrop,
}: {
  src: string;
  aspectRatio?: string | null;
  shape?: "rect" | "circle";
  circleCrop?: CircleCrop | null;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const clipIdRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const isCircleShape = shape === "circle";

  // Регистрируем клип в глобальном контроллере
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const id = nextClipId++;
    clipIdRef.current = id;

    video.muted = true;
    video.playsInline = true;

    clipController.register(id, video, setIsPlaying);

    return () => {
      clipController.unregister(id);
    };
  }, []);

  // Управляем авто-проигрыванием по вхождению/выходу из вьюпорта
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    const id = clipIdRef.current;
    if (!wrapper || !video || id == null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && !userPaused) {
          clipController.requestPlay(id);
        } else {
          clipController.pause(id);
        }
      },
      {
        root: null,
        threshold: 0.6,
      },
    );

    observer.observe(wrapper);

    return () => {
      observer.disconnect();
    };
  }, [userPaused]);

  function handleMouseLeave() {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      setIsMuted(true);
    }
  }

  function togglePlayPause(e: React.MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    const id = clipIdRef.current;
    const video = videoRef.current;
    if (id == null || !video) return;

    if (video.paused) {
      setUserPaused(false);
      clipController.requestPlay(id);
    } else {
      setUserPaused(true);
      clipController.pause(id);
    }
  }

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    const video = videoRef.current;
    if (!video) return;
    const next = !isMuted;
    video.muted = next;
    setIsMuted(next);
  }

  const vertical =
    aspectRatio === "VERTICAL_9_16" || !aspectRatio || aspectRatio === "";

  const circleVideoStyle =
    isCircleShape && circleCrop
      ? {
          transform: `translate(${circleCrop.x}%, ${circleCrop.y}%) scale(${circleCrop.scale})`,
          transformOrigin: "center center",
        }
      : undefined;

  return (
    <div
      ref={wrapperRef}
      className={
        isCircleShape
          ? "relative flex w-full items-center justify-center py-4"
          : "relative w-full overflow-hidden rounded-2xl bg-black"
      }
      onMouseLeave={handleMouseLeave}
    >
      {isCircleShape ? (
        <div className="relative w-[calc(100%-30px)] aspect-square overflow-hidden rounded-full bg-black">
          <video
            ref={videoRef}
            src={src}
            className="h-full w-full object-cover"
            style={circleVideoStyle}
            playsInline
            loop
            muted
          />
        </div>
      ) : (
        <div
          className={
            vertical
              ? "relative w-full pb-[177.78%]" // 9:16
              : "relative w-full pb-[56.25%]" // 16:9
          }
        >
          <video
            ref={videoRef}
            src={src}
            className="absolute inset-0 h-full w-full object-cover"
            playsInline
            loop
            muted
          />
        </div>
      )}

      {/* Большой матовый PLAY, если клип сейчас на паузе */}
      {!isPlaying && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/70 text-white shadow-lg">
            <Play className="h-8 w-8" />
          </div>
        </div>
      )}

      {/* Кнопки плеера — слева сверху */}
      <div className="absolute left-2 top-2 flex gap-2">
        <button
          type="button"
          onClick={togglePlayPause}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

export default function PostCard({
  post,
  collectionKey,
  postIds,
  originUrl,
}: PostCardProps) {
  const router = useRouter();
  const { openPostFromCollection } = usePostNavigation();

  const attachments = post.attachments || [];
  const hasAttachments = attachments.length > 0;

  const postType: PostType = normalizePostType(
    (post as any).kind as string | undefined,
  );

  const isPost = postType === "POST";
  const isMoment = postType === "MOMENT";
  const isClip = postType === "CLIP";
  const isCircle = postType === "CIRCLE";

  const isMediaPost = isPost && hasAttachments;
  const isTextPost = isPost && !hasAttachments;

  const clipAttachment =
    (isClip || isCircle) && hasAttachments
      ? attachments.find((a) => a.type === "VIDEO")
      : null;

  const handleClick = () => {
    if (collectionKey && postIds && postIds.length) {
      openPostFromCollection({
        collectionKey,
        postIds,
        postId: post.id,
        originUrl: originUrl ?? null,
      });
    } else {
      router.push(`/posts/${post.id}`);
    }
  };

  return (
    <PostContextMenu post={post}>
      <div
        onClick={handleClick}
        role="button"
        tabIndex={0}
        className="group block relative w-full flex flex-col cursor-pointer bg-[hsl(var(--background))] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--accent))]"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <article className="overflow-hidden rounded-2xl">
          {isMediaPost && (
            <PostMediaGalleryCard attachments={attachments} />
          )}

          {isClip && clipAttachment && (
            <ClipPreview
              src={clipAttachment.url}
              aspectRatio={post.aspectRatio}
              shape="rect"
            />
          )}

          {isCircle && clipAttachment && (
            <ClipPreview
              src={clipAttachment.url}
              aspectRatio={post.aspectRatio}
              shape="circle"
              circleCrop={post.circleCrop}
            />
          )}

          {(isMediaPost || ((isClip || isCircle) && clipAttachment)) && (
            <div className="w-full px-3 py-2">
              <PostCardLastComment post={post} />
            </div>
          )}

          {isTextPost && (
            <div className="w-full bg-[hsl(var(--card))] rounded-2xl border border-border px-3 pt-2 pb-3">
              <Comments
                post={post}
                fullView={false}
                showPostAsFirstItem={false}
                compact
                compactVariant="text-body"
              />
              <div className="mt-2 text-[11px] text-muted-foreground">
                @{post.user.username} · {formatRelativeDate(post.createdAt)}
              </div>
              <div className="w-full px-0 pt-2">
                <PostCardLastComment post={post} />
              </div>
            </div>
          )}
        </article>

        {/* Кнопка «подписаться» в правом верхнем углу на hover для всех карточек */}
        <div className="pointer-events-none absolute right-3 top-3 z-20">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              // TODO: здесь можно будет повесить реальный follow-экшен
            }}
            className="pointer-events-auto inline-flex items-center justify-center rounded-md bg-[hsl(var(--link))] px-3 py-1 text-xs font-semibold text-white shadow-sm opacity-0 transition-opacity       duration-150 group-hover:opacity-100"
          >
            подписаться
          </button>
        </div>
      </div>
    </PostContextMenu>
  );
}
