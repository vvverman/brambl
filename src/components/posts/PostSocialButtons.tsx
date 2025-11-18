"use client";

import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import { Share2, Repeat2, Eye } from "lucide-react";
import { 
  ArrowLeft, 
  ArrowRight, 
  MessageCircle, 
  SquarePen, 
  X
} from "@/components/icons/lucide-animated";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useSession } from "@/app/(main)/SessionProvider";

const iconSize = "h-7 w-7";

export default function PostSocialButtons({ post }) {
  const { user } = useSession();

  return (
    <div className="flex items-center h-16 px-2 bg-black text-white w-full border-b border-borderstroke">
      <div className="flex items-center gap-1 h-full">
        <Button variant="ghost" size="sm" className="flex items-center px-2 gap-2 font-normal rounded-none">
          <ArrowLeft className={iconSize} />
          <span className="text-base">Предыдущий</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 gap-2 font-normal rounded-none">
          <ArrowRight className={iconSize} />
          <span className="text-base">Следующий</span>
        </Button>
      </div>

      <Separator orientation="vertical" className="mx-4" />

      <div className="flex items-center gap-4 h-full">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some((like) => like.userId === user.id),
          }}
        />
        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some((b) => b.userId === user.id),
          }}
        />
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <MessageCircle className={iconSize} />
          <span>{post._count.comments}</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <SquarePen className={iconSize} />
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <Eye className={iconSize} />
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <Repeat2 className={iconSize} />
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <Share2 className={iconSize} />
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center px-2 rounded-none">
          <X className={iconSize} />
        </Button>
      </div>
    </div>
  );
}
