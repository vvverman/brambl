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

interface UserVideoPostsProps {
  userId: string;
  loggedInUserId: string;
}

export default function UserVideoPosts({
  userId,
  loggedInUserId,
}: UserVideoPostsProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["post-feed", "user-video-posts", userId],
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

  const videoPosts = allPosts.filter((post) => {
    const hasAttachments = !!(
      post.attachments && post.attachments.length > 0
    );
    const type = normalizePostType(
      (post as any).type as string | undefined,
      hasAttachments,
    );
    return type === "VIDEO" || type === "CLIP";
  });

  const videoPostIds = videoPosts.map((post) => post.id);
  const originUrl =
    typeof window !== "undefined"
      ? window.location.pathname + window.location.search
      : null;

  if (status === "pending") {
    return <PostsLoadingSkeleton />;
  }

  if (status === "success" && !videoPosts.length && !hasNextPage) {
    return (
      <p className="text-center text-muted-foreground">
        Видео‑постов пока нет.
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="text-center text-destructive">
        Ошибка при загрузке видео‑постов.
      </p>
    );
  }

  return (
    <InfiniteScrollContainer
      onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()}
    >
      <UserMasonryGrid>
        {videoPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            collectionKey={`user-video:${userId}`}
            postIds={videoPostIds}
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
