"use client";

import InfiniteScrollContainer from "@/components/InfiniteScrollContainer";
import MasonryGrid from "@/components/MasonryGrid";
import PostCard from "@/components/posts/PostCard";
import PostsLoadingSkeleton from "@/components/posts/PostsLoadingSkeleton";
import kyInstance from "@/lib/ky";
import { PostsPage } from "@/lib/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

interface UserQuotesProps {
  userId: string;
  loggedInUserId: string;
}

export default function UserQuotes({ userId, loggedInUserId }: UserQuotesProps) {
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
        .get(
          `/api/users/${userId}/posts`,
          {
            searchParams: {
              userId: loggedInUserId,
              ...(pageParam && { cursor: pageParam }),
            },
          }
        )
        .json<PostsPage>(),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const allPosts = data?.pages.flatMap((page) => page.posts).filter(Boolean) || [];
  const textPosts = allPosts.filter(post => !post.attachments || post.attachments.length === 0);

  if (status === "pending") {
    return <PostsLoadingSkeleton />;
  }

  if (status === "success" && !textPosts.length && !hasNextPage) {
    return (
      <p className="text-center text-muted-foreground">
        No text posts yet.
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="text-center text-destructive">
        An error occurred while loading text posts.
      </p>
    );
  }

  return (
    <InfiniteScrollContainer
      onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()}
    >
      <MasonryGrid>
        {textPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </MasonryGrid>
      {isFetchingNextPage && <Loader2 className="mx-auto my-3 animate-spin" />}
    </InfiniteScrollContainer>
  );
}
