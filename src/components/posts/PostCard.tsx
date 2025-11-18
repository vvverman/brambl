"use client";

import { PostData } from "@/lib/types";
import Link from "next/link";
import Comments from "../comments/Comments";
import PostMediaGalleryCard from "./PostMediaGalleryCard";

interface PostCardProps {
  post: PostData;
}

export default function PostCard({ post }: PostCardProps) {
  const attachments = post.attachments || [];

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block relative rounded-2xl w-full flex flex-col bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] cursor-pointer"
      aria-label="Открыть пост"
    >
      <article className="overflow-hidden">
        {attachments.length > 0 && (
          <PostMediaGalleryCard attachments={attachments} />
        )}

        {/* Под фоткой — только последний комментарий */}
        <div className="w-full px-3 py-2 rounded-b-2xl bg-[hsl(var(--card))]">
          <Comments
            post={post}
            fullView={false}
            showPostAsFirstItem={false}
            compact
          />
        </div>
      </article>
    </Link>
  );
}
