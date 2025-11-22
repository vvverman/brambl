"use client";

import { useEffect, useRef, useState } from "react";
import PostMediaGallery from "./PostMediaGallery";
import { PostData } from "@/lib/types";
import { useSession } from "@/app/(main)/SessionProvider";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import { MessageSquare, Play, Pause, Volume2, VolumeX } from "lucide-react";
import Comments from "../comments/Comments";

interface PostPageProps {
  post: PostData | null;
  similarPosts?: PostData[];
  comments?: any[];
}

function ClipPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.playsInline = true;
  }, []);

  function togglePlayPause() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const next = !isMuted;
    video.muted = next;
    setIsMuted(next);
  }

  return (
    <div className="mb-3">
      <div className="relative w-full max-w-[480px] mx-auto overflow-hidden rounded-2xl bg-black">
        <div className="relative w-full pb-[177.78%]">
          <video
            ref={videoRef}
            src={src}
            className="absolute inset-0 h-full w-full object-cover"
            controls={false}
            playsInline
          />
        </div>
        <div className="absolute right-3 top-3 flex gap-2">
          <button
            type="button"
            onClick={togglePlayPause}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PostPage({
  post,
  similarPosts = [],
  comments = [],
}: PostPageProps) {
  const { user } = useSession();

  if (!post) {
    return <div>Пост не найден</div>;
  }

  const attachments = post.attachments || [];
  const hasAttachments = attachments.length > 0;

  const isClip = post.kind === "CLIP";
  const isMoment = post.kind === "MOMENT";
  const isPost = post.kind === "POST";

  const clipAttachment =
    isClip && hasAttachments
      ? attachments.find((a) => a.type === "VIDEO")
      : null;

  // Для обычных постов и моментов показываем галерею, если есть вложения.
  // Для клипа — отдельный плеер.
  const showGallery =
    hasAttachments && !isClip;

  const baseFont = "Roboto, sans-serif";
  const LINE_HEIGHT_PX = 17;

  return (
    <div className="flex flex-row w-full gap-10 items-start">
      <div className="flex-1 min-w-[400px] max-w-[700px]">
        {showGallery && <PostMediaGallery attachments={attachments} />}

        {isClip && clipAttachment && (
          <ClipPlayer src={clipAttachment.url} />
        )}

        <div className="flex flex-col gap-1 px-3 py-2 bg-[hsl(var(--card))] rounded-b-2xl mt-2">
          <div className="flex flex-col mb-1">
            <span
              className="font-bold"
              style={{
                fontFamily: baseFont,
                fontSize: "13px",
                lineHeight: `${LINE_HEIGHT_PX}px`,
              }}
            >
              {post.user?.displayName || "Unknown"}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <span className="relative z-40">
                  <UserAvatar
                    avatarUrl={post.user?.avatarUrl || ""}
                    size={24}
                  />
                </span>
              </UserTooltip>
              <span
                className="relative z-40 hover:underline font-extralight"
                style={{
                  fontFamily: baseFont,
                  fontSize: "13px",
                  lineHeight: `${LINE_HEIGHT_PX}px`,
                }}
              >
                @{post.user?.username || "unknown"}
              </span>
            </div>
          </div>

          {/* Тело поста — всегда один и тот же формат текста */}
          <div
            className="break-words font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: `${LINE_HEIGHT_PX}px`,
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {post.content}
          </div>

          <div className="flex items-center gap-4 mt-2">
            <LikeButton
              postId={post.id}
              initialState={{
                likes: post._count?.likes || 0,
                isLikedByUser: user
                  ? post.likes.some((like) => like.userId === user.id)
                  : false,
              }}
            />
            <BookmarkButton
              postId={post.id}
              initialState={{
                isBookmarkedByUser: user
                  ? post.bookmarks.some((b) => b.userId === user.id)
                  : false,
              }}
              className="relative"
            />
            {post.user?.id === user?.id && (
              <PostMoreButton post={post} className="relative" />
            )}
            <span className="flex items-center gap-1">
              <MessageSquare className="size-5" />
              {post._count?.comments || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="w-[410px] min-w-[320px] max-w-[450px]">
        <Comments post={post} fullView showPostAsFirstItem={false} />
      </div>
    </div>
  );
}
