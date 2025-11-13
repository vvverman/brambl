"use client";

import { PostData } from "@/lib/types";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import { useSession } from "@/app/(main)/SessionProvider";
import { MessageSquare } from "lucide-react";

interface PostCardProps {
  post: PostData;
}

const baseFont = "Roboto, sans-serif";

export default function PostCard({ post }: PostCardProps) {
  const { user } = useSession();
  const coverUrl = post.coverUrl || (post.attachments.length > 0 ? post.attachments[0].url : null);

  return (
    <article
      className="relative overflow-hidden rounded-2xl w-full flex flex-col bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]"
      style={{
        fontFamily: baseFont,
        fontSize: "13px",
        lineHeight: "17px",
      }}
    >
      <Link
        href={`/posts/${post.id}`}
        className="absolute inset-0 z-20"
        aria-label="Открыть пост"
        tabIndex={-1}
      />

      {coverUrl && (
        <div className="relative w-full bg-[hsl(var(--card))] rounded-t-2xl">
          <img
            src={coverUrl}
            alt="Обложка поста"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderTopLeftRadius: "0.75rem",
              borderTopRightRadius: "0.75rem",
            }}
            draggable={false}
          />
        </div>
      )}

      <div className="flex flex-col gap-1 w-full px-3 py-1.5 bg-[hsl(var(--card))] rounded-b-2xl">
        <div className="flex flex-col mb-1">
          <span
            className="font-bold"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: "17px",
            }}
          >
            {post.user.displayName}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <UserTooltip user={post.user}>
              <Link href={`/users/${post.user.username}`} className="relative z-40">
                <UserAvatar avatarUrl={post.user.avatarUrl} size={24} />
              </Link>
            </UserTooltip>
            <Link
              href={`/users/${post.user.username}`}
              className="relative z-40 hover:underline font-extralight"
              style={{
                fontFamily: baseFont,
                fontSize: "13px",
                lineHeight: "17px",
              }}
            >
              @{post.user.username}
            </Link>
          </div>
        </div>

        {/* Текст поста - ограничен 4 строками */}
        <div
          className="break-words font-extralight"
          style={{
            fontFamily: baseFont,
            fontSize: "13px",
            lineHeight: "17px",
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {post.content}
        </div>

        <div
          className="flex items-center justify-between mt-1 font-extralight"
          style={{
            fontFamily: baseFont,
            fontSize: "13px",
            lineHeight: "17px",
          }}
        >
          <div className="flex items-center gap-4">
            <LikeButton
              postId={post.id}
              initialState={{
                likes: post._count.likes,
                isLikedByUser: post.likes.some((like) => like.userId === user.id),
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
                isBookmarkedByUser: post.bookmarks.some((b) => b.userId === user.id),
              }}
              className="relative"
            />
            {post.user.id === user.id && (
              <PostMoreButton post={post} className="relative" />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
