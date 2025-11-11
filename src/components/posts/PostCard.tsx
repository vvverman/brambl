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
  console.log("post:", post);

  const { user } = useSession();
  const aspectRatio = post.aspectRatio || "VERTICAL_9_16";

  const getCardClass = () => {
    const mobileClass = "aspect-[9/16]";
    switch (aspectRatio) {
      case "VERTICAL_9_16":
        return cn(mobileClass, "sm:aspect-[9/16]");
      case "HORIZONTAL_4_3":
        return cn(mobileClass, "sm:aspect-[4/3]");
      case "SQUARE_1_1":
        return cn(mobileClass, "sm:aspect-square");
      case "VERTICAL_3_4":
        return cn(mobileClass, "sm:aspect-[16/9]");
      case "TEXT_ONLY":
        return cn(mobileClass, "sm:aspect-square");
      default:
        return mobileClass;
    }
  };

  const getTextClass = () => {
    const mobileClass = "line-clamp-6";
    switch (aspectRatio) {
      case "VERTICAL_9_16":
        return "hidden sm:hidden";
      case "HORIZONTAL_4_3":
      case "SQUARE_1_1":
        return cn(mobileClass, "sm:line-clamp-4");
      case "VERTICAL_3_4":
      case "TEXT_ONLY":
        return cn(mobileClass, "sm:line-clamp-none");
      default:
        return mobileClass;
    }
  };

  const cover = post.coverUrl ? { url: post.coverUrl } : post.attachments.length > 0 ? post.attachments[0] : null;

  return (
    <article className={cn(
      "group/post relative overflow-hidden rounded-2xl bg-card border border-borderstroke",
      getCardClass()
    )}>
      <Link
        href={`/posts/${post.id}`}
        className="absolute inset-0 z-20"
        aria-label="Открыть пост"
        tabIndex={-1}
      />

      {/* Обложка */}
      {cover && (
        <img
          src={cover.url}
          alt="Обложка поста"
          className="w-full h-auto rounded-lg object-cover"
        />
      )}

      {/* Градиент и контент */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 z-10" />

      <div className="relative z-30 flex flex-col justify-between h-full p-4 text-white pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <UserTooltip user={post.user}>
            <Link href={`/users/${post.user.username}`} className="relative z-40">
              <UserAvatar avatarUrl={post.user.avatarUrl} size={32} />
            </Link>
          </UserTooltip>
          <div className="flex flex-col">
            <span className="text-base font-semibold">{post.user.displayName}</span>
            <Link href={`/users/${post.user.username}`} className="font-semibold text-sm relative z-40 hover:underline">
              @{post.user.username}
            </Link>
          </div>
        </div>

        {aspectRatio !== "VERTICAL_9_16" && (
          <div className={cn("mt-auto pointer-events-none", getTextClass())}>
            <p className="text-sm leading-snug">{post.content}</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-2 pointer-events-auto z-40 relative">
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
