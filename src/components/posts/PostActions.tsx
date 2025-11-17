"use client";

import { PostData } from "@/lib/types";
import LikeButton from "./LikeButton";
import { Session } from "next-auth";

interface PostActionsProps {
  post: PostData;
  session?: Session | null;
}

export default function PostActions({ post, session }: PostActionsProps) {
  return (
    <div className="flex text-muted-foreground">
      <LikeButton
        postId={post.id}
        initialState={{
          likes: post._count.likes,
          isLikedByUser: post.likes.some((like) => like.userId === session?.user?.id),
        }}
      />
    </div>
  );
}
