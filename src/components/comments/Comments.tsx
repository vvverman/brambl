"use client";

import kyInstance from "@/lib/ky";
import { CommentsPage, PostData } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import Comment from "./Comment";
import CommentInput from "./CommentInput";
import Linkify from "../Linkify";

interface CommentsProps {
  post: PostData;
  fullView?: boolean;
  showPostAsFirstItem?: boolean;
  compact?: boolean;
}

export default function Comments({
  post,
  fullView,
  showPostAsFirstItem,
  compact,
}: CommentsProps) {
  const { data, fetchNextPage, hasNextPage, isFetching, status } =
    useInfiniteQuery({
      queryKey: ["comments", post.id],
      queryFn: ({ pageParam }) =>
        kyInstance
          .get(
            `/api/posts/${post.id}/comments`,
            pageParam ? { searchParams: { cursor: pageParam } } : {},
          )
          .json<CommentsPage>(),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage) => lastPage.previousCursor,
      select: (data) => data,
    });

  const comments = data?.pages.flatMap((page) => page.comments) ?? [];
  const lastComment = comments[0];

  const displayComment =
    compact && !lastComment && post.content
      ? {
          id: "post-root",
          content: post.content,
          createdAt: post.createdAt,
          user: post.user,
        }
      : lastComment;

  if (fullView) {
    return (
      <div className="space-y-3">
        {status === "pending" && (
          <div className="flex justify-center">
            <Loader2 className="animate-spin" />
          </div>
        )}
        {status === "error" && (
          <p className="text-center text-destructive">
            An error occurred while loading comments.
          </p>
        )}
        <div className="divide-y">
          {showPostAsFirstItem && (
            <div className="flex gap-2 py-3">
              <UserTooltip user={post.user}>
                <Link href={`/users/${post.user.username}`}>
                  <UserAvatar avatarUrl={post.user.avatarUrl} size={30} />
                </Link>
              </UserTooltip>
              <div className="flex-1">
                <div className="flex gap-1">
                  <UserTooltip user={post.user}>
                    <Link
                      href={`/users/${post.user.username}`}
                      className="font-bold hover:underline"
                    >
                      {post.user.displayName}
                    </Link>
                  </UserTooltip>
                  <span className="text-muted-foreground text-xs">
                    {formatRelativeDate(post.createdAt)}
                  </span>
                </div>
                <Linkify>
                  <p className="mt-1 whitespace-pre-line break-words text-sm">
                    {post.content}
                  </p>
                </Linkify>
              </div>
            </div>
          )}
          {comments.length > 0 && (
            <>
              {[...comments].slice().reverse().map((comment) => (
                <Comment
                  key={comment.id}
                  comment={comment}
                  fullView={fullView}
                />
              ))}
            </>
          )}
        </div>
        {hasNextPage && (
          <Button
            variant="link"
            className="mx-auto block"
            onClick={() => fetchNextPage()}
            disabled={isFetching}
          >
            {isFetching ? (
              <Loader2 className="animate-spin" />
            ) : (
              "Load previous comments"
            )}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {status === "pending" && (
        <div className="flex justify-center">
          <Loader2 className="animate-spin" />
        </div>
      )}
      {status === "error" && (
        <p className="text-center text-destructive">
          An error occurred while loading comments.
        </p>
      )}
      {displayComment && (
        <div className="flex gap-2">
          <UserTooltip user={displayComment.user}>
            <Link href={`/users/${displayComment.user.username}`}>
              <UserAvatar
                avatarUrl={displayComment.user.avatarUrl}
                size={30}
              />
            </Link>
          </UserTooltip>
          <div className="flex-1 text-xs min-w-0">
            <div className="flex gap-1">
              <UserTooltip user={displayComment.user}>
                <Link
                  href={`/users/${displayComment.user.username}`}
                  className="font-bold hover:underline"
                >
                  @{displayComment.user.username}
                </Link>
              </UserTooltip>
              <span className="text-muted-foreground">
                {formatRelativeDate(displayComment.createdAt)}
              </span>
            </div>
            <p className="mt-1 text-muted-foreground line-clamp-2 break-all">
              <Linkify>{displayComment.content}</Linkify>
            </p>
          </div>
        </div>
      )}

      {!compact && (
        <>
          {post._count.comments > 1 && (
            <Link
              href={`/posts/${post.id}`}
              className="block text-sm font-medium text-blue-500 hover:underline"
            >
              Показать все комментарии
            </Link>
          )}
          <div className="mt-3">
            <CommentInput post={post} />
          </div>
        </>
      )}
    </div>
  );
}
