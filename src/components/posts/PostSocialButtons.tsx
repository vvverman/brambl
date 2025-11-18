"use client";

import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import { Eye, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useSession } from "@/app/(main)/SessionProvider";
import ArrowLeft from "@/components/icons/lucide-animated/arrow-left";
import ArrowRight from "@/components/icons/lucide-animated/arrow-right";
import MessageCircle from "@/components/icons/lucide-animated/message-circle";
import Repeat2 from "@/components/ui/repeat-2";
import Pencil from "@/components/ui/pencil";
import X from "@/components/icons/lucide-animated/x";

const iconSize = "h-7 w-7";

export default function PostSocialButtons({ post }) {
  const { user } = useSession();

  return (
    <div className="flex items-center h-16 px-2 bg-black text-white w-full border-b border-borderstroke">
      {/* Кнопки навигации */}
      <div className="flex items-center gap-1 h-full">
        <Button variant="ghost" size="sm" className="flex items-center px-2 gap-2 font-normal rounded-none">
          <ArrowLeft className={iconSize} />
          <span className="text-base">Предыдущий</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 gap-2 font-normal rounded-none">
          <span className="text-base">Следующий</span>
          <ArrowRight className={iconSize} />
        </Button>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      {/* Социальные кнопки */}
      <div className="flex items-center gap-7 h-full">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some((like) => like.userId === user?.id),
          }}
          iconClassName={iconSize}
        />
        <div className="flex items-center gap-2">
          <MessageCircle className={iconSize} />
          <span className="text-lg">{post._count.comments}</span>
        </div>
        <div className="flex items-center gap-2">
          <Repeat2 className={iconSize} />
          <span className="text-lg">{post._count.reposts ?? 0}</span>
        </div>
        <div className="flex items-center gap-2">
          <Eye className={iconSize} />
          <span className="text-lg">{post._count.views ?? 0}</span>
        </div>
        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some((bookmark) => bookmark.userId === user?.id),
          }}
          iconClassName={iconSize}
        />
        <Button variant="ghost" size="icon" aria-label="Share">
          <Share2 className={iconSize} />
        </Button>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      <div className="flex items-center flex-1 min-w-0 h-full px-2">
        <span className="font-bold text-lg truncate w-full">
          {post.content.length > 70 ? post.content.slice(0, 65) + "..." : post.content}
        </span>
      </div>
      <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
      <Button variant="ghost" size="icon" className="flex items-center justify-center gap-2 mr-2" aria-label="Edit">
        <Pencil className={iconSize} />
      </Button>
      <Button variant="ghost" size="icon" className="w-20 h-16 flex items-center justify-center gap-2" aria-label="Close">
        <Link href="/">
          <X className={iconSize} />
        </Link>
      </Button>
    </div>
  );
}
