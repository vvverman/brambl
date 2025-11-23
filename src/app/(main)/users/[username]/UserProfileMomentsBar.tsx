"use client";

import InfiniteScrollContainer from "@/components/InfiniteScrollContainer";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import kyInstance from "@/lib/ky";
import { PostsPage } from "@/lib/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";

interface UserProfileMomentsBarProps {
  userId: string;
  loggedInUserId: string;
  avatarSrc: string | null;
  displayLabel: string;
}

export default function UserProfileMomentsBar({
  userId,
  loggedInUserId,
  avatarSrc,
  displayLabel,
}: UserProfileMomentsBarProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["post-feed", "user-profile-moments-bar", userId],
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

  // В баре показываем и обычные моменты, и Круги, вперемешку по дате
  const momentLikePosts = allPosts.filter(
    (post) => post.kind === "MOMENT" || post.kind === "CIRCLE",
  );

  if (status === "pending") {
    return (
      <div className="w-full">
        <div className="flex items-center gap-3 overflow-x-auto py-3 px-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center gap-1 animate-pulse flex-none"
            >
              <div className="rounded-full p-[3px] border-[4px] border-muted">
                <Avatar className="h-[56px] w-[56px]">
                  <AvatarFallback />
                </Avatar>
              </div>
              <span className="max-w-16 h-3 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <p className="text-sm text-destructive">
        Ошибка при загрузке моментов.
      </p>
    );
  }

  if (!momentLikePosts.length && !hasNextPage) {
    return null;
  }

  return (
    <InfiniteScrollContainer
      onBottomReached={() =>
        hasNextPage && !isFetching && !isFetchingNextPage && fetchNextPage()
      }
    >
      <div className="flex items-center gap-3 overflow-x-auto py-3 px-2">
        {momentLikePosts.map((post, index) => {
          const attachments = post.attachments || [];
          const videoAttachment =
            attachments.find((a) => a.type === "VIDEO") || null;
          const imageAttachment =
            attachments.find((a) => a.type === "IMAGE") || null;

          return (
            <Link
              key={post.id}
              href={`/moments/${userId}`}
              className="flex flex-col items-center gap-1 focus:outline-none flex-none"
            >
              <div className="rounded-full p-[3px] border-[3px] border-primary">
                <Avatar className="h-[56px] w-[56px] overflow-hidden">
                  {videoAttachment ? (
                    <video
                      src={videoAttachment.url}
                      className="h-full w-full object-cover"
                      autoPlay
                      loop
                      muted
                      playsInline
                    />
                  ) : imageAttachment ? (
                    <AvatarImage
                      src={imageAttachment.url}
                      alt={`Момент ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : avatarSrc ? (
                    <AvatarImage
                      src={avatarSrc}
                      alt={displayLabel}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <AvatarFallback className="text-xs font-medium">
                      {displayLabel.trim().slice(0, 2).toUpperCase() || "MM"}
                    </AvatarFallback>
                  )}
                </Avatar>
              </div>
              <span className="max-w-16 truncate text-[10px] text-foreground/80">
                Момент {index + 1}
              </span>
            </Link>
          );
        })}
        {isFetchingNextPage && (
          <Loader2 className="mx-auto my-3 h-4 w-4 animate-spin" />
        )}
      </div>
    </InfiniteScrollContainer>
  );
}
