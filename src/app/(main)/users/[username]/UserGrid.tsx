"use client";

import InfiniteScrollContainer from "@/components/InfiniteScrollContainer";
import Image from "next/image";
import Link from "next/link";
import kyInstance from "@/lib/ky";
import { PostsPage } from "@/lib/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Media } from "@prisma/client";

interface UserGridProps {
  userId: string;
  loggedInUserId: string;
}

interface PostWithMedia {
  id: string;
  attachments: Media[];
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="aspect-[3/4] bg-muted animate-pulse" />
      ))}
    </div>
  );
}

export default function UserGrid({ userId, loggedInUserId }: UserGridProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["post-feed", "user-grid", userId],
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
  const imagePosts = allPosts
    .filter((post): post is PostWithMedia => 
      post.attachments && post.attachments.length > 0 && post.attachments.some(media => media.type === "IMAGE")
    )
    .map(post => ({
      id: post.id,
      firstImage: post.attachments.find(media => media.type === "IMAGE")!,
    }));

  if (status === "pending") {
    return <GridSkeleton />;
  }

  if (status === "success" && !imagePosts.length && !hasNextPage) {
    return (
      <p className="text-center text-muted-foreground py-8">
        No images yet.
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="text-center text-destructive py-8">
        An error occurred while loading images.
      </p>
    );
  }

  return (
    <InfiniteScrollContainer
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px"
      onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()}
    >
      {imagePosts.map((post) => (
        <Link key={post.id} href={`/posts/${post.id}`} className="relative block overflow-hidden group aspect-[3/4]">
          <Image
            src={post.firstImage.url}
            alt=""
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </Link>
      ))}
      {isFetchingNextPage && <Loader2 className="col-span-full mx-auto my-3 animate-spin" />}
    </InfiniteScrollContainer>
  );
}
