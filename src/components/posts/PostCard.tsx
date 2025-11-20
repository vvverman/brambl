"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PostData, PostType } from "@/lib/types";
import { normalizePostType } from "@/lib/postType";
import { formatRelativeDate } from "@/lib/utils";
import Link from "next/link";
import Comments from "../comments/Comments";
import PostMediaGalleryCard from "./PostMediaGalleryCard";
import DeletePostDialog from "./DeletePostDialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { usePostNavigation } from "@/context/PostNavigationContext";

interface PostCardProps {
  post: PostData;
  collectionKey?: string;
  postIds?: string[];
  originUrl?: string | null;
}

export default function PostCard({
  post,
  collectionKey,
  postIds,
  originUrl,
}: PostCardProps) {
  const router = useRouter();
  const { openPostFromCollection } = usePostNavigation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const attachments = post.attachments || [];
  const hasAttachments = attachments.length > 0;

  const postType: PostType = normalizePostType(
    (post as any).type as string | undefined,
    hasAttachments,
  );

  const isQuote = postType === "QUOTE";
  const isArticle = postType === "ARTICLE";
  const isPhoto = postType === "PHOTO";
  const isVideo = postType === "VIDEO";
  const isMoment = postType === "MOMENT";
  const isClip = postType === "CLIP";

  const isMediaPost = isPhoto && hasAttachments;
  const isTextPost = isQuote || isArticle;

  const handleClick = () => {
    if (collectionKey && postIds && postIds.length) {
      openPostFromCollection({
        collectionKey,
        postIds,
        postId: post.id,
        originUrl: originUrl ?? null,
      });
    } else {
      router.push(`/posts/${post.id}`);
    }
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            onClick={handleClick}
            role="button"
            tabIndex={0}
            className="block relative w-full flex flex-col cursor-pointer bg-[hsl(var(--background))] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--accent))]"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }}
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

                    {isArticle && (
                      <div className="mt-2 text-[11px] text-muted-foreground">
                        @{post.user.username} · {formatRelativeDate(post.createdAt)}
                      </div>
                    )}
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
                          onClick={(e) => e.stopPropagation()}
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
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent>
          <ContextMenuItem
            inset
            className="text-destructive"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDeleteDialogOpen(true);
            }}
          >
            Удалить
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <DeletePostDialog
        post={post}
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
}
