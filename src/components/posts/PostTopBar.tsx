"use client";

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

const squareButton =
  "flex h-16 w-16 flex-shrink-0 items-center justify-center px-0 py-0 active:bg-white/10 focus-visible:outline-none";
const iconSize = "size-5 text-[hsl(var(--foreground))]"; // из переменной темы

export default function PostTopBar({ post }) {
  const { user } = useSession();

  return (
    <div className="flex h-16 w-full items-center bg-[hsl(var(--card))] border-b border-borderstroke">
      {/* Левый блок: Предыдущий и Следующий пост */}
      <div className="flex h-full">
        <button type="button" className={squareButton}>
          <ArrowLeft className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <ArrowRight className={iconSize} />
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
          <RefreshCcw className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <SquareArrowUp className={iconSize} />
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
          <MessageCircle className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <ChartLine className={iconSize} />
        </button>
      </div>

      {/* Заполнитель: растягивается и прижимает правый блок к правому краю */}
      <div className="flex-1" />

      {/* Правый блок: Изменить и Закрыть */}
      <div className="flex h-full">
        <button type="button" className={squareButton}>
          <SquarePen className={iconSize} />
        </button>
        <button type="button" className={squareButton}>
          <X className={iconSize} />
        </button>
      </div>
    </div>
  );
}
