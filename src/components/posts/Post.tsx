"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import { PostData } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Media } from "@prisma/client";
import { MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Comments from "../comments/Comments";
import Linkify from "../Linkify";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import BookmarkButton from "./BookmarkButton";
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
        <div className="flex-1 space-y-3 min-w-0">
          {/* Header */}
          <div className="flex justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <UserTooltip user={post.user}>
                <Link
                  href={`/users/${post.user.username}`}
                  className="font-medium hover:underline"
                >
                  {post.user.displayName}
                </Link>
              </UserTooltip>
              <span className="text-muted-foreground">@{post.user.username}</span>
              <Link
                href={`/posts/${post.id}`}
                className="text-muted-foreground hover:underline"
                suppressHydrationWarning
              >
                {formatRelativeDate(post.createdAt)}
              </Link>
            </div>
            {post.user.id === user.id && (
              <PostMoreButton
                post={post}
                className="opacity-0 transition-opacity group-hover/post:opacity-100"
              />
            )}
          </div>

          {/* Text Content */}
          <Linkify>
            <div className="whitespace-pre-line break-words">{post.content}</div>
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
          <div className="border-t border-borderstroke pt-3">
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
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        attachments.length > 1 && "sm:grid sm:grid-cols-2",
      )}
    >
      {attachments.map((m) => (
        <MediaPreview key={m.id} media={m} />
      ))}
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
}

function MediaPreview({ media }: MediaPreviewProps) {
  if (media.type === "IMAGE") {
    return (
      <Image
        src={media.url}
        alt="Attachment"
        width={500}
        height={500}
        className="mx-auto size-fit max-h-[30rem] rounded"
      />
    );
  }

  if (media.type === "VIDEO") {
    return (
      <div>
        <video
          src={media.url}
          controls
          className="mx-auto size-fit max-h-[30rem] rounded"
        />
      </div>
    );
  }

  return <p className="text-destructive">Unsupported media type</p>;
}
