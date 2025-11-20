"use client";

import kyInstance from "@/lib/ky";
import { CommentsPage, PostData } from "@/lib/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import Linkify from "../Linkify";

interface PostCardLastCommentProps {
  post: PostData;
}

type CommentItem = CommentsPage["comments"][number];

export default function PostCardLastComment({ post }: PostCardLastCommentProps) {
  const { data, status } = useInfiniteQuery({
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
  const commentsCount = post._count.comments;
  const hasMoreThanOne = commentsCount > 1;

  const rawType = (post as any).type as string | undefined;
  const isArticlePost = rawType === "ARTICLE";
  const isQuotePost = rawType === "QUOTE";

  let displayComment: CommentItem | null = comments[0] ?? null;

  // Если ещё нет комментов и это не цитата/статья — показываем кусок текста поста как «коммент»
  if (!displayComment && !isArticlePost && !isQuotePost && post.content) {
    displayComment = {
      id: "post-root",
      content: post.content,
      createdAt: post.createdAt,
      user: post.user,
    } as CommentItem;
  }

  const isLoading = status === "pending" && !displayComment;

  return (
    <div className="flex gap-2">
      {/* Левая колонка: аватар или заглушка под отступ */}
      {isLoading ? (
        <div className="flex items-center justify-center h-[30px] w-[30px]">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : displayComment ? (
        <UserTooltip user={displayComment.user}>
          <Link
            href={`/users/${displayComment.user.username}`}
            onClick={(e) => e.stopPropagation()}
          >
            <UserAvatar avatarUrl={displayComment.user.avatarUrl} size={30} />
          </Link>
        </UserTooltip>
      ) : (
        <div className="h-[30px] w-[30px]" />
      )}

      {/* Правая колонка: текст + нижняя строка «ещё / высказаться» */}
      <div className="min-w-0 flex-1 text-[11px] leading-[15px]">
        {displayComment && (
          <p className="line-clamp-2 break-all text-muted-foreground">
            <UserTooltip user={displayComment.user}>
              <Link
                href={`/users/${displayComment.user.username}`}
                className="font-semibold hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                @{displayComment.user.username}
              </Link>
            </UserTooltip>{" "}
            <Linkify>{displayComment.content}</Linkify>
          </p>
        )}

        <div className="mt-1 flex items-center gap-3">
          {hasMoreThanOne && (
            <Link
              href={`/posts/${post.id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1"
            >
              <span className="font-semibold text-[hsl(var(--link))]">
                ещё
              </span>
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(var(--link))] text-[9px] leading-none text-white">
                {commentsCount}
              </span>
            </Link>
          )}

          <Link
            href={`/posts/${post.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-[11px] leading-[15px] text-[hsl(var(--link))]"
          >
            высказаться
          </Link>
        </div>
      </div>
    </div>
  );
}
