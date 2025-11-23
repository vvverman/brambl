"use client";

import InfiniteScrollContainer from "@/components/InfiniteScrollContainer";
import UserMasonryGrid from "./UserMasonryGrid";
import PostCard from "@/components/posts/PostCard";
import PostsLoadingSkeleton from "@/components/posts/PostsLoadingSkeleton";
import kyInstance from "@/lib/ky";
import { PostsPage } from "@/lib/types";
import { normalizePostType } from "@/lib/postType";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

interface UserAllPostsProps {
  userId: string;
  loggedInUserId: string;
}

/**
 * Вкладка "Всё" на профиле:
 * показывает все посты пользователя, КРОМЕ моментов (POST + CLIP),
 * отсортированные по дате создания (новые сверху).
 */
export default function UserAllPosts({
  userId,
  loggedInUserId,
}: UserAllPostsProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["post-feed", "user-all-posts", userId],
    queryFn: ({ pageParam }) =>
      kyInstance
        .get(`/api/users/${userId}/posts`, {
          searchParams: {
            userId: loggedInUserId,
            ...(pageParam && { cursor: pageParam }),
          },
        })
        .json<PostsPage>(),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const allPosts =
    data?.pages.flatMap((page) => page.posts).filter(Boolean) || [];

  const visiblePosts = allPosts
    .filter((post) => {
      const hasAttachments = !!(
        post.attachments && post.attachments.length > 0
      );
      const type = normalizePostType(
        (post as any).type as string | undefined,
        hasAttachments,
      );
      return type === "POST" || type === "CLIP";
    })
    // Сортируем по дате создания: новые сверху
    .slice()
    .sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return bTime - aTime;
    });

  const postIds = visiblePosts.map((post) => post.id);
  const originUrl =
    typeof window !== "undefined"
      ? window.location.pathname + window.location.search
      : null;

  if (status === "pending") {
    return <PostsLoadingSkeleton />;
  }

  if (status === "success" && !visiblePosts.length && !hasNextPage) {
    return (
      <p className="text-center text-muted-foreground">
        У пользователя пока нет постов и клипов.
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="text-center text-destructive">
        Ошибка при загрузке постов.
      </p>
    );
  }

  return (
    <InfiniteScrollContainer
      onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()}
    >
      <UserMasonryGrid>
        {visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            collectionKey={`user-all:${userId}`}
            postIds={postIds}
            originUrl={originUrl}
          />
        ))}
      </UserMasonryGrid>
      {isFetchingNextPage && (
        <Loader2 className="mx-auto my-3 animate-spin" />
      )}
    </InfiniteScrollContainer>
  );
}
