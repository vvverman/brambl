"use client";

import PostMediaGallery from "./PostMediaGallery";
import { PostData, PostType } from "@/lib/types";
import { useSession } from "@/app/(main)/SessionProvider";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import { MessageSquare } from "lucide-react";
import Comments from "../comments/Comments";
import Link from "next/link";

interface PostPageProps {
  post: PostData | null;
  similarPosts?: PostData[];
  comments?: any[];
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

export default function PostPage({ post, similarPosts = [], comments = [] }: PostPageProps) {
  const { user } = useSession();

  if (!post) {
    return <div>Пост не найден</div>;
  }

  const attachments = post.attachments || [];
  const hasAttachments = attachments.length > 0;

  const postType = normalizePostType((post as any).type, hasAttachments);

  const isQuote = postType === "QUOTE";
  const isArticle = postType === "ARTICLE";
  const isPhoto = postType === "PHOTO";
  const isVideo = postType === "VIDEO";
  const isMoment = postType === "MOMENT";
  const isClip = postType === "CLIP";

  const showGallery = !isQuote && hasAttachments;
  const hasSimilar = similarPosts.length > 0;

  const baseFont = "Roboto, sans-serif";
  const LINE_HEIGHT_PX = 17;

  return (
    <div className="flex flex-row w-full gap-10 items-start">
      <div className="flex-1 min-w-[400px] max-w-[700px]">
        {isQuote ? (
          <div className="mb-4 space-y-2">
            <h3 className="px-3 text-xs font-medium text-muted-foreground">
              Популярные цитаты
            </h3>
            <div className="space-y-2">
              {hasSimilar ? (
                similarPosts.map((sp) => (
                  <Link
                    key={sp.id}
                    href={`/posts/${sp.id}`}
                    className="block px-3 py-2 rounded-2xl bg-[hsl(var(--card))] hover:bg-[hsl(var(--card))/0.95] transition-colors"
                  >
                    <p className="text-xs font-bold truncate">
                      @{sp.user?.username || "unknown"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2 break-words">
                      {sp.content}
                    </p>
                  </Link>
                ))
              ) : (
                <div className="px-3 text-xs text-muted-foreground">
                  Похожих цитат пока нет
                </div>
              )}
            </div>
          </div>
        ) : (
          showGallery && <PostMediaGallery attachments={attachments} />
        )}

        <div className="flex flex-col gap-1 px-3 py-2 bg-[hsl(var(--card))] rounded-b-2xl mt-2">
          <div className="flex flex-col mb-1">
            <span
              className="font-bold"
              style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}
            >
              {post.user?.displayName || "Unknown"}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <span className="relative z-40">
                  <UserAvatar avatarUrl={post.user?.avatarUrl || ""} size={24} />
                </span>
              </UserTooltip>
              <span
                className="relative z-40 hover:underline font-extralight"
                style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}
              >
                @{post.user?.username || "unknown"}
              </span>
            </div>
          </div>

          {!isQuote && (
            <div
              className="break-words font-extralight"
              style={{
                fontFamily: baseFont,
                fontSize: "13px",
                lineHeight: `${LINE_HEIGHT_PX}px`,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {post.content}
            </div>
          )}

          <div className="flex items-center gap-4 mt-2">
            <LikeButton
              postId={post.id}
              initialState={{
                likes: post._count?.likes || 0,
                isLikedByUser: user ? post.likes.some((like) => like.userId === user.id) : false,
              }}
            />
            <BookmarkButton
              postId={post.id}
              initialState={{
                isBookmarkedByUser: user ? post.bookmarks.some((b) => b.userId === user.id) : false,
              }}
              className="relative"
            />
            {post.user?.id === user?.id && <PostMoreButton post={post} className="relative" />}
            <span className="flex items-center gap-1">
              <MessageSquare className="size-5" />
              {post._count?.comments || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="w-[410px] min-w-[320px] max-w-[450px]">
        <Comments post={post} fullView showPostAsFirstItem={isQuote} />
      </div>
    </div>
  );
}
