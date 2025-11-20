"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/app/(main)/SessionProvider";
import { PostData } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { MessageSquare } from "lucide-react";
import Link from "next/link";
import Comments from "../comments/Comments";
import Linkify from "../Linkify";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import BookmarkButton from "./BookmarkButton";
import FollowButton from "../FollowButton";
import LikeButton from "./LikeButton";
import PostMediaGallery from "./PostMediaGallery";
import PostMoreButton from "./PostMoreButton";
import { usePostNavigation } from "@/context/PostNavigationContext";

interface PostProps {
  post: PostData;
  collectionKey?: string;
  postIds?: string[];
  originUrl?: string | null;
}

export default function Post({
  post,
  collectionKey,
  postIds,
  originUrl,
}: PostProps) {
  const { user } = useSession();
  const router = useRouter();
  const { openPostFromCollection } = usePostNavigation();

  const handleOpenPost = () => {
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
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenPost();
                  }}
                >
                  {formatRelativeDate(post.createdAt)}
                </Link>
              </div>

              {/* Text Content */}
              <Linkify>
                <div className="whitespace-pre-line break-words text-sm leading-snug">
                  {post.content.length > 666
                    ? post.content.slice(0, 666) + "..."
                    : post.content}
                </div>
              </Linkify>
            </div>
            {post.user.id !== user.id && (
              <FollowButton
                userId={post.user.id}
                isFollowedByUser={post.user.isFollowedByUser}
                className="-mt-0.5"
              />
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
            <PostMediaGallery attachments={post.attachments} />
          )}

          {/* Actions */}
          <div className="flex justify-between gap-5 pt-3">
            <div className="flex items-center gap-5">
              <LikeButton
                postId={post.id}
                initialState={{
                  likes: post._count.likes,
                  isLikedByUser: post.likes.some(
                    (like) => like.userId === user.id,
                  ),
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
