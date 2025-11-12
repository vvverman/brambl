"use client";

import { PostData } from "@/lib/types";
import { cn } from "@/lib/utils";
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

export default function PostCard({ post }: PostCardProps) {
  const { user } = useSession();

  const coverUrl = post.coverUrl || (post.attachments.length > 0 ? post.attachments[0].url : null);

  return (
    <article className="relative overflow-hidden rounded-2xl w-full bg-black flex flex-col">
      <Link
        href={`/posts/${post.id}`}
        className="absolute inset-0 z-20"
        aria-label="Открыть пост"
        tabIndex={-1}
      />

      {/* Обложка по ширине */}
      {!!coverUrl && (
        <div className="relative w-full bg-black">
          <img
            src={coverUrl}
            alt="Обложка поста"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderTopLeftRadius: "1rem",
              borderTopRightRadius: "1rem",
              background: "#141414",
            }}
            draggable={false}
          />
        </div>
      )}

      {/* Контент снизу */}
      <div className={cn(
        "flex flex-col justify-end gap-3 w-full px-4 py-4",
        "bg-black"
      )}>
        {/* Автор */}
        <div className="flex items-center gap-3 mb-1">
          <UserTooltip user={post.user}>
            <Link href={`/users/${post.user.username}`} className="relative z-40">
              <UserAvatar avatarUrl={post.user.avatarUrl} size={32} />
            </Link>
          </UserTooltip>
          <div className="flex flex-col">
            <span className="text-base font-semibold text-white">{post.user.displayName}</span>
            <Link href={`/users/${post.user.username}`} className="font-semibold text-sm relative z-40 hover:underline text-white">
              @{post.user.username}
            </Link>
          </div>
        </div>
        {/* Текст поста */}
        <div className="text-sm text-white line-clamp-6 break-words">{post.content}</div>

        {/* Панелька действий */}
        <div className="flex items-center justify-between mt-3">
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
              <span className="text-sm">{post._count.comments}</span>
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
