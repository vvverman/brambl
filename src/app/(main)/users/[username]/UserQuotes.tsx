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

interface UserQuotesProps {
  userId: string;
  loggedInUserId: string;
}

export default function UserQuotes({
  userId,
  loggedInUserId,
}: UserQuotesProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["post-feed", "user-quotes", userId],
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

  const quotePosts = allPosts.filter((post) => {
    const hasAttachments = !!(
      post.attachments && post.attachments.length > 0
    );
    const type = normalizePostType(
      (post as any).type as string | undefined,
      hasAttachments,
    );
    return type === "QUOTE";
  });

  const quotePostIds = quotePosts.map((post) => post.id);
  const originUrl =
    typeof window !== "undefined"
      ? window.location.pathname + window.location.search
      : null;

  if (status === "pending") {
    return <PostsLoadingSkeleton />;
  }

  if (status === "success" && !quotePosts.length && !hasNextPage) {
    return (
      <p className="text-center text-muted-foreground">
        Цитат пока нет.
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="text-center text-destructive">
        Ошибка при загрузке цитат.
      </p>
    );
  }

  return (
    <InfiniteScrollContainer
      onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()}
    >
      <UserMasonryGrid>
        {quotePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            collectionKey={`user-quotes:${userId}`}
            postIds={quotePostIds}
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
