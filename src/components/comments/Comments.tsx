"use client";

import kyInstance from "@/lib/ky";
import { CommentsPage, PostData } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import Comment from "./Comment";
import CommentInput from "./CommentInput";
import Linkify from "../Linkify";

type CompactVariant = "default" | "text-body" | "text-last";

interface CommentsProps {
  post: PostData;
  fullView?: boolean;
  showPostAsFirstItem?: boolean;
  compact?: boolean;
  compactVariant?: CompactVariant;
}

export default function Comments({
  post,
  fullView,
  showPostAsFirstItem,
  compact,
  compactVariant = "default",
}: CommentsProps) {
  const {
    data,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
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
    staleTime: Infinity,
  });

  const comments = data?.pages.flatMap((page) => page.comments) ?? [];
  const lastComment = comments[0];
  const hasComments = comments.length > 0;
  const attachments = post.attachments ?? [];
  const hasMedia = attachments.length > 0;

  const rawType = (post as any).type as string | undefined;
  const isArticlePost = rawType === "ARTICLE";
  const isQuotePost = rawType === "QUOTE";

  const loadingBlock =
    status === "pending" ? (
      <div className="flex justify-center">
        <Loader2 className="animate-spin" />
      </div>
    ) : null;

  const errorBlock =
    status === "error" ? (
      <p className="text-center text-destructive">
        An error occurred while loading comments.
      </p>
    ) : null;

  const renderPostBodyCompact = () => {
    if (!post.content) return null;

    return (
      <div className="flex gap-2">
        <UserTooltip user={post.user}>
          <Link href={`/users/${post.user.username}`}>
            <UserAvatar avatarUrl={post.user.avatarUrl} size={30} />
          </Link>
        </UserTooltip>
        <div className="flex-1 text-xs min-w-0">
          {isArticlePost && post.title ? (
            <div className="font-semibold text-[13px] break-words line-clamp-2">
              {post.title}
            </div>
          ) : (
            <div className="flex gap-1">
              <UserTooltip user={post.user}>
                <Link
                  href={`/users/${post.user.username}`}
                  className="font-bold hover:underline"
                >
                  @{post.user.username}
                </Link>
              </UserTooltip>
              <span className="text-muted-foreground">
                {formatRelativeDate(post.createdAt)}
              </span>
            </div>
          )}
          {isArticlePost ? (
            <div
              className="mt-1 text-muted-foreground break-words prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          ) : (
            <p
              className={`mt-1 text-muted-foreground break-words break-all ${
                isQuotePost ? "text-[13px]" : ""
              }`}
            >
              <Linkify>{post.content}</Linkify>
            </p>
          )}
        </div>
      </div>
    );
  };

  const renderCompactComment = (comment: (typeof comments)[number]) => {
    return (
      <div className="flex gap-2">
        <UserTooltip user={comment.user}>
          <Link href={`/users/${comment.user.username}`}>
            <UserAvatar avatarUrl={comment.user.avatarUrl} size={30} />
          </Link>
        </UserTooltip>
        <div className="flex-1 min-w-0 text-[11px] leading-[15px]">
          <p className="text-muted-foreground line-clamp-2 break-all">
            <UserTooltip user={comment.user}>
              <Link
                href={`/users/${comment.user.username}`}
                className="font-bold hover:underline"
              >
                @{comment.user.username}
              </Link>
            </UserTooltip>{" "}
            <Linkify>{comment.content}</Linkify>
          </p>
        </div>
      </div>
    );
  };

  // Лейзи‑лоадинг: догружаем следующую страницу, когда пользователь доскроллил до низа списка
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage) return;
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      {
        root: null,
        rootMargin: "200px 0px 0px 0px",
        threshold: 0.1,
      },
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (fullView) {
    return (
      <div className="space-y-3">
        {loadingBlock}
        {errorBlock}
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
                {isArticlePost ? (
                  <div
                    className="mt-1 whitespace-pre-wrap break-words text-sm prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                  />
                ) : (
                  <Linkify>
                    <p className="mt-1 whitespace-pre-line break-words text-sm">
                      {post.content}
                    </p>
                  </Linkify>
                )}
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
          {/* Сенсор для лейзи‑лоадинга — когда попадает в зону видимости, грузим следующую страницу */}
          <div ref={loadMoreRef} className="h-4" />
          {isFetchingNextPage && (
            <div className="flex justify-center py-2">
              <Loader2 className="animate-spin" />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (compact) {
    if (compactVariant === "text-body") {
      return (
        <div className="space-y-3">
          {loadingBlock}
          {errorBlock}
          {renderPostBodyCompact()}
        </div>
      );
    }

    if (compactVariant === "text-last") {
      return (
        <div className="space-y-3">
          {loadingBlock}
          {errorBlock}
          {hasComments && lastComment && renderCompactComment(lastComment)}
        </div>
      );
    }

    const displayComment =
      lastComment ||
      (!hasMedia && post.content
        ? {
            id: "post-root",
            content: post.content,
            createdAt: post.createdAt,
            user: post.user,
          }
        : null);

    return (
      <div className="space-y-3">
        {loadingBlock}
        {errorBlock}
        {displayComment && renderCompactComment(displayComment)}
      </div>
    );
  }

  const displayComment =
    !lastComment && post.content
      ? {
          id: "post-root",
          content: post.content,
          createdAt: post.createdAt,
          user: post.user,
        }
      : lastComment;

  return (
    <div className="space-y-3">
      {loadingBlock}
      {errorBlock}
      {displayComment && renderCompactComment(displayComment)}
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
