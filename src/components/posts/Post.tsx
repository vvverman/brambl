"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import { PostData } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Media } from "@prisma/client";
import { MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Comments from "../comments/Comments";
import Linkify from "../Linkify";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import BookmarkButton from "./BookmarkButton";
import FollowButton from "../FollowButton";
import LikeButton from "./LikeButton";
import PostMoreButton from "./PostMoreButton";

interface PostProps {
  post: PostData;
}

export default function Post({ post }: PostProps) {
  const { user } = useSession();

  return (
    <article className="group/post bg-transparent p-5 border-b border-borderstroke">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <UserTooltip user={post.user}>
            <Link href={`/users/${post.user.username}`}>
              <UserAvatar avatarUrl={post.user.avatarUrl} size={36} />
            </Link>
          </UserTooltip>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-1 min-w-0">
          {/* Header */}
          <div className="flex justify-between gap-3">
            <div className="flex items-center gap-2 text-sm flex-1">
              <span className="font-bold">@{post.user.username}</span>
              <Link
                href={`/posts/${post.id}`}
                className="text-muted-foreground hover:underline"
                suppressHydrationWarning
              >
                {formatRelativeDate(post.createdAt)}
              </Link>
            </div>
            {post.user.id !== user.id && (
              <FollowButton userId={post.user.id} isFollowedByUser={post.user.isFollowedByUser} />
            )}
            {post.user.id === user.id && (
              <PostMoreButton
                post={post}
                className="opacity-0 transition-opacity group-hover/post:opacity-100"
              />
            )}
          </div>

          {/* Text Content */}
          <Linkify>
            <div className="whitespace-pre-line break-words">
              {post.content.length > 666 ? post.content.slice(0, 666) + "..." : post.content}
            </div>
          </Linkify>

          {/* Media */}
          {!!post.attachments.length && (
            <MediaPreviews attachments={post.attachments} />
          )}

          {/* Actions */}
          <div className="flex justify-between gap-5 pt-3">
            <div className="flex items-center gap-5">
              <LikeButton
                postId={post.id}
                initialState={{
                  likes: post._count.likes,
                  isLikedByUser: post.likes.some((like) => like.userId === user.id),
                }}
              />
              <div className="flex items-center gap-2">
                <MessageSquare className="size-5" />
                <span className="text-sm font-medium tabular-nums">
                  {post._count.comments}{" "}
                  <span className="hidden sm:inline">comments</span>
                </span>
              </div>
            </div>
            <BookmarkButton
              postId={post.id}
              initialState={{
                isBookmarkedByUser: post.bookmarks.some(
                  (bookmark) => bookmark.userId === user.id,
                ),
              }}
            />
          </div>

          {/* Comments Section */}
          <div className="pt-3">
            <Comments post={post} />
          </div>
        </div>
      </div>
    </article>
  );
}

interface MediaPreviewsProps {
  attachments: Media[];
}

function MediaPreviews({ attachments }: MediaPreviewsProps) {
  if (attachments.length === 0) return null;

  if (attachments.length === 1) {
    return (
      <div className="relative w-full h-64 md:h-80 rounded-lg overflow-hidden bg-black">
        <MediaPreview media={attachments[0]} />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    onSelect();

    return () => emblaApi.off('select', onSelect);
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  return (
    <div className="relative w-full rounded-lg overflow-hidden bg-black h-64 md:h-80">
      <div className="overflow-hidden h-full" ref={emblaRef}>
        <div className="flex h-full">
          {attachments.map((media, index) => (
            <div key={index} className="flex-[0_0_100%] min-w-0 h-full">
              <MediaPreview media={media} />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 rounded-full p-2 text-white transition-colors"
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 rounded-full p-2 text-white transition-colors"
      >
        <ChevronRight className="size-6" />
      </button>

      {/* Pagination Dots */}
      {attachments.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {attachments.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-colors",
                index === selectedIndex ? "bg-white" : "bg-white/50 hover:bg-white"
              )}
            />
          ))}
        </div>
      )}

      {/* Counter */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
        <span className="bg-black/50 text-white px-3 py-1 rounded-full text-sm">
          {selectedIndex + 1} / {attachments.length}
        </span>
      </div>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
}

function MediaPreview({ media }: MediaPreviewProps) {
  if (media.type === "IMAGE") {
    return (
      <div className="relative w-full h-full">
        <Image
          src={media.url}
          alt="Attachment"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 500px"
        />
      </div>
    );
  }

  if (media.type === "VIDEO") {
    return (
      <video
        src={media.url}
        controls
        className="w-full h-full object-cover rounded"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-muted text-destructive p-4">
      Unsupported media type
    </div>
  );
}
