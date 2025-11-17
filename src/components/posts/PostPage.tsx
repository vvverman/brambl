"use client";

import PostMediaGallery from "./PostMediaGallery";
import { PostData } from "@/lib/types";
import { useSession } from "@/app/(main)/SessionProvider";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import PostMoreButton from "./PostMoreButton";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import { MessageSquare } from "lucide-react";

interface PostPageProps {
  post: PostData | null;
  similarPosts?: PostData[];
  comments?: any[];
}

export default function PostPage({ post, similarPosts = [], comments = [] }: PostPageProps) {
  const { user } = useSession();

  if (!post) {
    return <div>Пост не найден</div>;
  }

  const attachments = post.attachments || [];
  const baseFont = "Roboto, sans-serif";
  const LINE_HEIGHT_PX = 17;

  return (
    <div className="flex flex-row w-full gap-10 items-start">
      <div className="flex-1 min-w-[400px] max-w-[700px]">
        {attachments.length > 0 && <PostMediaGallery attachments={attachments} />}
        <div className="flex flex-col gap-1 px-3 py-2 bg-[hsl(var(--card))] rounded-b-2xl mt-2">
          <div className="flex flex-col mb-1">
            <span className="font-bold" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
              {post.user?.displayName || "Unknown"}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <UserTooltip user={post.user}>
                <span className="relative z-40">
                  <UserAvatar avatarUrl={post.user?.avatarUrl || ""} size={24} />
                </span>
              </UserTooltip>
              <span className="relative z-40 hover:underline font-extralight" style={{ fontFamily: baseFont, fontSize: "13px", lineHeight: `${LINE_HEIGHT_PX}px` }}>
                @{post.user?.username || "unknown"}
              </span>
            </div>
          </div>
          <div
            className="break-words font-extralight"
            style={{
              fontFamily: baseFont,
              fontSize: "13px",
              lineHeight: `${LINE_HEIGHT_PX}px`,
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
            {post.content}
          </div>
          <div className="flex items-center gap-4 mt-2">
            <LikeButton postId={post.id} initialState={{ likes: post._count?.likes || 0, isLikedByUser: user ? post.likes.some(like => like.userId === user.id) : false }} />
            <BookmarkButton postId={post.id} initialState={{ isBookmarkedByUser: user ? post.bookmarks.some(b => b.userId === user.id) : false }} className="relative" />
            {post.user?.id === user?.id && <PostMoreButton post={post} className="relative" />}
            <span className="flex items-center gap-1">
              <MessageSquare className="size-5" />
              {post._count?.comments || 0}
            </span>
          </div>
        </div>
        <div className="mt-8">
          <div>Здесь будут похожие посты</div>
        </div>
      </div>
      <div className="w-[410px] min-w-[320px] max-w-[450px]">
        <div>Здесь будут комментарии</div>
      </div>
    </div>
  );
}
