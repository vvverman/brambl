"use client";

import { PostData } from "@/lib/types";
import { MessageSquare, Share, Repeat2 } from "lucide-react";
import { Session } from "next-auth";
import LikeButton from "./LikeButton";

interface PostActionsProps {
  post: PostData;
  session?: Session | null;
}

export default function PostActions({ post, session }: PostActionsProps) {
  return (
    <div className="flex justify-between gap-5 text-muted-foreground">
      <LikeButton
        postId={post.id}
        initialState={{
          likes: post._count.likes,
          isLikedByUser: post.likes.some((like) => like.userId === session?.user?.id),
        }}
      />
      <div className="flex items-center gap-2 cursor-pointer hover:text-blue-500">
        <MessageSquare className="size-5" />
        <span className="text-sm font-medium">{post._count.comments}</span>
      </div>
      <div className="flex items-center gap-2 cursor-pointer hover:text-green-500">
        <Repeat2 className="size-5" />
      </div>
      <div className="flex items-center gap-2 cursor-pointer hover:text-blue-500">
        <Share className="size-5" />
      </div>
    </div>
  );
}
