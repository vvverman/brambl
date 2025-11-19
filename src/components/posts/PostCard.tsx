"use client";

import { PostData, PostType } from "@/lib/types";
import Link from "next/link";
import Comments from "../comments/Comments";
import PostMediaGalleryCard from "./PostMediaGalleryCard";

interface PostCardProps {
  post: PostData;
}

function normalizePostType(rawType: string | null | undefined, hasAttachments: boolean): PostType {
  switch (rawType) {
    case "QUOTE":
    case "ARTICLE":
    case "PHOTO":
    case "VIDEO":
    case "MOMENT":
    case "CLIP":
      return rawType;
    case "text":
      return "ARTICLE";
    case "photo":
      return "PHOTO";
    case "video":
      return "VIDEO";
    default:
      if (hasAttachments) return "PHOTO";
      return "ARTICLE";
  }
}

export default function PostCard({ post }: PostCardProps) {
  const attachments = post.attachments || [];
  const hasAttachments = attachments.length > 0;

  const postType = normalizePostType((post as any).type, hasAttachments);

  const isQuote = postType === "QUOTE";
  const isArticle = postType === "ARTICLE";
  const isPhoto = postType === "PHOTO";
  const isVideo = postType === "VIDEO";
  const isMoment = postType === "MOMENT";
  const isClip = postType === "CLIP";

  const isMediaPost = isPhoto && hasAttachments;
  const isTextPost = isQuote || isArticle;

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block relative w-full flex flex-col cursor-pointer bg-[hsl(var(--background))] rounded-2xl"
      aria-label="Открыть пост"
    >
      <article className="overflow-hidden rounded-2xl">
        {isMediaPost && (
          <PostMediaGalleryCard attachments={attachments} />
        )}

        {isMediaPost && (
          <div className="w-full px-3 py-2">
            <Comments
              post={post}
              fullView={false}
              showPostAsFirstItem={false}
              compact
              compactVariant="default"
            />
          </div>
        )}

        {isTextPost && (
          <>
            <div className="w-full bg-[hsl(var(--card))] rounded-2xl border border-border px-3 pt-2 pb-3">
              <Comments
                post={post}
                fullView={false}
                showPostAsFirstItem={false}
                compact
                compactVariant="text-body"
              />
            </div>

            <div className="w-full px-3 pt-2 pb-1">
              <Comments
                post={post}
                fullView={false}
                showPostAsFirstItem={false}
                compact
                compactVariant="text-last"
              />
            </div>

            {post._count.comments > 1 && (
              <div className="w-full px-3 pb-3">
                <div className="flex gap-2 text-[11px]">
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

        {!isMediaPost && !isTextPost && (
          <div className="w-full px-3 py-4">
            <p className="text-xs text-muted-foreground">
              {isVideo && "Видео пока в разработке"}
              {isMoment && "Моменты пока в разработке"}
              {isClip && "Клипы пока в разработке"}
              {!isVideo && !isMoment && !isClip && "Формат поста пока не поддержан"}
            </p>
          </div>
        )}
      </article>
    </Link>
  );
}
