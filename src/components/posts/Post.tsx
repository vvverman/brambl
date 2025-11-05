"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import { PostData } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Media } from "@prisma/client";
import { MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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
      <div className="flex gap-3 items-start">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <UserTooltip user={post.user}>
            <Link href={`/users/${post.user.username}`}>
              <UserAvatar avatarUrl={post.user.avatarUrl} size={36} />
            </Link>
          </UserTooltip>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header with text inside (left flex-col) */}
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              {/* Username + date row */}
              <div className="flex items-center gap-2 text-sm leading-none">
                <Link
                  href={`/users/${post.user.username}`}
                  className="font-bold hover:underline underline-offset-2"
                >
                  @{post.user.username}
                </Link>
                <Link
                  href={`/posts/${post.id}`}
                  className="text-muted-foreground hover:underline"
                  suppressHydrationWarning
                >
                  {formatRelativeDate(post.createdAt)}
                </Link>
              </div>

              {/* Text Content */}
              <Linkify>
                <div className="whitespace-pre-line break-words text-sm leading-snug">
                  {post.content.length > 666 ? post.content.slice(0, 666) + "..." : post.content}
                </div>
              </Linkify>
            </div>
            {post.user.id !== user.id && (
              <FollowButton userId={post.user.id} isFollowedByUser={post.user.isFollowedByUser} className="-mt-0.5" />
            )}
            {post.user.id === user.id && (
              <PostMoreButton
                post={post}
                className="opacity-0 transition-opacity group-hover/post:opacity-100 -mt-0.5"
              />
            )}
          </div>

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
      <div className="relative w-full rounded-lg overflow-hidden mt-2">
        <MediaPreview media={attachments[0]} isSingle />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageHeights, setImageHeights] = useState<number[]>([]);
  const [maxHeight, setMaxHeight] = useState(0);
  const [measured, setMeasured] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    onSelect();
    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  // Обновляем maxHeight и measured при изменении высот
  useEffect(() => {
    if (imageHeights.length === attachments.length && imageHeights.every(h => h > 0)) {
      const newMax = Math.max(...imageHeights);
      setMaxHeight(newMax);
      setMeasured(true);
    }
  }, [imageHeights, attachments.length]);

  const handleImageLoad = useCallback((index: number, height: number) => {
    setImageHeights(prev => {
      const newHeights = [...prev];
      if (!newHeights[index]) {
        newHeights[index] = height;
      }
      return newHeights;
    });
  }, []);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <div className="relative w-full rounded-lg overflow-hidden mt-2 group" style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}>
      <div className="h-full" ref={emblaRef}>
        <div className="flex" style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}>
          {attachments.map((media, index) => (
            <div
              key={index}
              className="relative min-w-0 flex-[0_0_100%]"
              style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}
            >
              <MediaPreview 
                media={media} 
                measured={measured}
                maxHeight={maxHeight}
                onImageLoad={(height) => handleImageLoad(index, height)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-50 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-50 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronRight className="size-6" />
      </button>

      {/* Counter */}
      <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-sm z-10 transition-all opacity-50 group-hover:opacity-100">
        {selectedIndex + 1} / {attachments.length}
      </div>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
  isSingle?: boolean;
  measured?: boolean;
  maxHeight?: number;
  onImageLoad?: (height: number) => void;
}

function MediaPreview({ media, isSingle = false, measured = false, maxHeight = 0, onImageLoad }: MediaPreviewProps) {
  const isMultiple = !isSingle;

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget as HTMLImageElement;
    if (onImageLoad) {
      onImageLoad(img.clientHeight);
    }
  };

  const showMeasured = isMultiple && measured && maxHeight > 0;

  if (isSingle) {
    return (
      <div className="relative w-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            {/* Blurred background (fill container, visible on sides if scaled) */}
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
              sizes="100vw"
              priority={false}
            />
            {/* Main image: full width, auto height, max 680px scale down */}
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="100vw"
              className="relative z-10 w-full h-auto object-contain max-h-[400px] md:max-h-[680px]"
              priority={true}
            />
          </>
        )}
        {media.type === "VIDEO" && (
          <video
            src={media.url}
            controls
            className="relative w-full h-auto object-contain max-h-[400px] md:max-h-[680px]"
          />
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="w-full h-48 flex items-center justify-center bg-gray-200 text-destructive">
            Unsupported media type
          </div>
        )}
      </div>
    );
  }

  if (showMeasured) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            {/* Blurred scaled background Image */}
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 object-cover z-0 scale-110 blur-2xl opacity-30"
              sizes="(max-width: 768px) 100vw, 600px"
              priority={false}
            />
            {/* Main image on top, centered vertically and horizontally, fill height */}
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Image
                src={media.url}
                alt="Attachment"
                width={0}
                height={0}
                sizes="(max-width: 768px) 100vw, 600px"
                className="w-auto h-full max-w-full object-contain"
                priority={true}
              />
            </div>
          </>
        )}
        {media.type === "VIDEO" && (
          <div className="relative w-full h-full flex items-center justify-center z-10">
            <video
              src={media.url}
              controls
              className="w-auto h-full max-w-full object-contain"
            />
          </div>
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive p-4 z-10">
            Unsupported media type
          </div>
        )}
      </div>
    );
  }

  // Initial render for multiple: measure height
  return (
    <div className="relative w-full overflow-hidden">
      {media.type === "IMAGE" && (
        <>
          {/* Blurred scaled background Image for measurement */}
          <Image
            src={media.url}
            alt=""
            fill
            className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
            sizes="(max-width: 768px) 100vw, 600px"
            priority={false}
          />
          {/* Main image for measurement */}
          <div className="relative z-10 w-full">
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="(max-width: 768px) 100vw, 600px"
              className="w-full h-auto object-contain"
              priority={true}
              onLoad={handleLoad}
            />
          </div>
        </>
      )}
      {media.type === "VIDEO" && (
        <div className="relative w-full z-10">
          <video
            src={media.url}
            controls
            className="w-full h-auto object-contain"
            onLoadedMetadata={(e) => {
              const video = e.currentTarget as HTMLVideoElement;
              if (onImageLoad) {
                onImageLoad(video.videoHeight * (video.videoWidth / video.clientWidth));
              }
            }}
          />
        </div>
      )}
      {media.type !== "IMAGE" && media.type !== "VIDEO" && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive p-4 z-10">
          Unsupported media type
        </div>
      )}
    </div>
  );
}
