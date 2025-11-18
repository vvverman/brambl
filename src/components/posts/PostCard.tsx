"use client";

import { useRef, useLayoutEffect, useState } from "react";
import { PostData } from "@/lib/types";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import { useSession } from "@/app/(main)/SessionProvider";
import { MessageSquare } from "lucide-react";
import PostMediaGalleryCard from "./PostMediaGalleryCard";

interface PostCardProps {
  post: PostData;
}

const baseFont = "Roboto, sans-serif";
const LINE_HEIGHT_PX = 17;

export default function PostCard({ post }: PostCardProps) {
  const { user } = useSession();
  const attachments = post.attachments || [];
  const [maxCardHeight, setMaxCardHeight] = useState<number | undefined>(
    undefined,
  );
  const [lineClamp, setLineClamp] = useState<number | undefined>(undefined);
  const cardRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (attachments.length === 0 && cardRef.current && controlsRef.current) {
      const width = cardRef.current.offsetWidth;
      const maxHeight = (width * 16) / 9;
      const controlsHeight = controlsRef.current.offsetHeight;
      const availableTextHeight = maxHeight - controlsHeight - 52;
      setMaxCardHeight(maxHeight);
      const lines = Math.max(
        1,
        Math.floor(availableTextHeight / LINE_HEIGHT_PX),
      );
      setLineClamp(lines);
    } else {
      setMaxCardHeight(undefined);
      setLineClamp(undefined);
    }
  }, [attachments.length, post.content]);

  const ControlsPanel = () => (
    <div
      ref={controlsRef}
      className="flex items-center justify-between mt-1 font-extralight"
      style={{
        pointerEvents: "auto",
        fontFamily: baseFont,
        fontSize: "13px",
        lineHeight: `${LINE_HEIGHT_PX}px`,
      }}
    >
      <div className="flex items-center gap-4">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some(
              (like) => like.userId === user.id,
            ),
          }}
        />
        <div className="flex items-center gap-1">
          <MessageSquare className="size-5" />
          <span>{post._count.comments}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some(
              (b) => b.userId === user.id,
            ),
          }}
          className="relative"
        />
        {post.user.id === user.id && (
          <PostMoreButton post={post} className="relative" />
        )}
      </div>
    </div>
  );

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block relative rounded-2xl w-full flex flex-col bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] cursor-pointer"
      aria-label="Открыть пост"
    >
      <article
        ref={cardRef}
        className="overflow-hidden"
        style={{
          fontFamily: baseFont,
          fontSize: "13px",
          lineHeight: `${LINE_HEIGHT_PX}px`,
          maxHeight: attachments.length === 0 ? maxCardHeight : undefined,
        }}
      >
        {attachments.length > 0 && (
          <PostMediaGalleryCard attachments={attachments} />
        )}

        <div
          className={`flex flex-col gap-1 w-full px-3 py-1.5 ${
            attachments.length > 0 ? "rounded-b-2xl" : ""
          } bg-[hsl(var(--card))]`}
        >
          <div className="flex flex-col mb-1">
            <span
              className="font-bold"
              style={{
                fontFamily: baseFont,
                fontSize: "13px",
                lineHeight: `${LINE_HEIGHT_PX}px`,
              }}
            >
              {post.user.displayName}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <span className="relative z-40">
                  <UserAvatar avatarUrl={post.user.avatarUrl} size={24} />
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
                @{post.user.username}
              </span>
            </div>
          </div>
          <div
            className="break-words font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: `${LINE_HEIGHT_PX}px`,
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: lineClamp || 1,
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {post.content}
          </div>
          {ControlsPanel()}
        </div>
      </article>
    </Link>
  );
}
