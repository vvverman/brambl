"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/app/(main)/SessionProvider";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  SquarePen,
  X,
  RefreshCcw,
  SquareArrowUp,
  ChartLine,
} from "@/components/icons/lucide-animated";
import { usePostNavigation } from "@/context/PostNavigationContext";

const squareButton =
  "flex h-16 w-16 flex-shrink-0 items-center justify-center px-0 py-0 active:bg-[hsl(var(--foreground))]/10 focus-visible:outline-none";
const iconSize = "size-6 text-[hsl(var(--foreground))]";

interface PostTopBarProps {
  post: any;
}

export default function PostTopBar({ post }: PostTopBarProps) {
  const { user } = useSession();
  const router = useRouter();
  const { state, goToPrev, goToNext } = usePostNavigation();

  const handlePrevPost = () => {
    if (state.postIds.length > 0 && state.currentIndex > 0) {
      goToPrev();
    } else {
      router.back();
    }
  };

  const handleNextPost = () => {
    if (
      state.postIds.length > 0 &&
      state.currentIndex >= 0 &&
      state.currentIndex < state.postIds.length - 1
    ) {
      goToNext();
    }
  };

  return (
    <div className="flex h-16 w-full items-center bg-[hsl(var(--background))] border-b border-border">
      {/* Левый блок: Предыдущий и Следующий пост */}
      <div className="flex h-full">
        <button type="button" className={squareButton} onClick={handlePrevPost}>
          <ArrowLeft size={24} className={iconSize} />
        </button>
        <button type="button" className={squareButton} onClick={handleNextPost}>
          <ArrowRight size={24} className={iconSize} />
        </button>
      </div>

      {/* Отступ 100px перед центральными кнопками */}
      <div className="w-[100px] flex-shrink-0" />

      {/* Центральный блок: Лайк, Репост, Поделиться, Букмаркс, Комментарии, Просмотры */}
      <div className="flex h-full">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some(
              (like) => like.userId === user.id,
            ),
          }}
          iconClassName={iconSize}
          className={squareButton}
        />
        <button type="button" className={squareButton}>
          <RefreshCcw size={24} className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <SquareArrowUp size={24} className={iconSize} />
        </button>
        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some(
              (b) => b.userId === user.id,
            ),
          }}
          iconClassName={iconSize}
          className={squareButton}
        />
        <button type="button" className={squareButton}>
          <MessageCircle size={24} className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <ChartLine size={24} className={iconSize} />
        </button>
      </div>

      {/* Заполнитель: растягивается и прижимает правый блок к правому краю */}
      <div className="flex-1" />

      {/* Правый блок: Изменить и Закрыть */}
      <div className="flex h-full">
        <button type="button" className={squareButton}>
          <SquarePen size={24} className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <X size={24} className={iconSize} />
        </button>
      </div>
    </div>
  );
}
