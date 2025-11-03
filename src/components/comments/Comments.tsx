"use client";

import kyInstance from "@/lib/ky";
import { CommentsPage, PostData } from "@/lib/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import Comment from "./Comment";
import CommentInput from "./CommentInput";

interface CommentsProps {
  post: PostData;
}

export default function Comments({ post }: CommentsProps) {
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
      getNextPageParam: (firstPage) => firstPage.previousCursor,
      select: (data) => ({
        pages: [...data.pages].reverse(),
        pageParams: [...data.pageParams].reverse(),
      }),
    });

  const comments = data?.pages.flatMap((page) => page.comments) ?? [];

  return (
    <div className="space-y-3">
      {/* Comments list */}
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
      {comments.length > 0 && (
        <div className="divide-y">
          {comments.filter(Boolean).map((comment) => (
            <Comment key={comment.id} comment={comment} />
          ))}
        </div>
      )}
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

      {/* Comment input */}
      <CommentInput post={post} />
    </div>
  );
}
