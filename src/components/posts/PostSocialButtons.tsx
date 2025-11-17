"use client";

import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import { MessageCircle, Repeat2, Eye, Share2, Pencil, ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useSession } from "@/app/(main)/SessionProvider";

export default function PostSocialButtons({ post }) {
  const { user } = useSession();

  return (
    <div className="flex items-center h-16 px-2 bg-black text-white w-full border-b border-borderstroke">
      <div className="flex items-center gap-3 h-full">
        <Button variant="ghost" size="icon">
          <ArrowLeft className="h-7 w-7" />
        </Button>
        <span className="text-lg">Предыдущий</span>
        <Button variant="ghost" size="icon">
          <ArrowRight className="h-7 w-7" />
        </Button>
        <span className="text-lg">Следующий</span>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      <div className="flex items-center gap-7 h-full">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some((like) => like.userId === user?.id),
          }}
        />
        <div className="flex items-center gap-2">
          <MessageCircle className="h-7 w-7" />
          <span className="text-lg">{post._count.comments}</span>
        </div>
        <div className="flex items-center gap-2">
          <Repeat2 className="h-7 w-7" />
          <span className="text-lg">{post._count.reposts ?? 0}</span>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="h-7 w-7" />
          <span className="text-lg">{post._count.views ?? 0}</span>
        </div>
        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some((bookmark) => bookmark.userId === user?.id),
          }}
        />
        <Button variant="ghost" size="icon" aria-label="Share">
          <Share2 className="h-7 w-7" />
        </Button>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      <div className="flex items-center flex-1 min-w-0 h-full px-2">
        <span className="font-bold text-lg truncate w-full">
          {post.content.length > 70 ? post.content.slice(0, 65) + "..." : post.content}
        </span>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      <Button variant="ghost" size="icon" className="w-20 h-16 flex items-center justify-center gap-2" aria-label="Edit">
        <Pencil className="h-7 w-7" />
        <Link href="/">
          <X className="h-8 w-8" />
        </Link>
      </Button>
    </div>
  );
}
