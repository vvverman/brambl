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
  const hasMedia = attachments.length > 0;

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block relative w-full flex flex-col cursor-pointer bg-[hsl(var(--background))] rounded-2xl"
      aria-label="Открыть пост"
    >
      <article className="overflow-hidden rounded-2xl">
        {hasMedia && (
          <PostMediaGalleryCard attachments={attachments} />
        )}

        {hasMedia ? (
          <div className="w-full px-3 py-2">
            <Comments
              post={post}
              fullView={false}
              showPostAsFirstItem={false}
              compact
              compactVariant="default"
            />
          </div>
        ) : (
          <>
            {/* Внутренняя серая плашка с текстом поста + обводка */}
            <div className="w-full bg-[hsl(var(--card))] rounded-2xl border border-border px-3 pt-2 pb-3">
              <Comments
                post={post}
                fullView={false}
                showPostAsFirstItem={false}
                compact
                compactVariant="text-body"
              />
            </div>

            {/* Последний комментарий на фоне background */}
            <div className="w-full px-3 pt-2 pb-1">
              <Comments
                post={post}
                fullView={false}
                showPostAsFirstItem={false}
                compact
                compactVariant="text-last"
              />
            </div>

            {/* "ещё N" — выровнено по тексту комментария */}
            {post._count.comments > 1 && (
              <div className="w-full px-3 pb-3">
                <div className="flex gap-2 text-[11px]">
                  {/* Спейсер по ширине аватара, чтобы текст начинался там же, где текст комментария */}
                  <div className="w-[30px]" />
                  <Link
                    href={`/posts/${post.id}`}
                    className="inline-flex items-center gap-2 font-bold text-[hsl(var(--accent))]"
                  >
                    <span>ещё</span>
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[hsl(var(--accent))] text-[10px] leading-none text-white">
                      {post._count.comments}
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </article>
    </Link>
  );
}
