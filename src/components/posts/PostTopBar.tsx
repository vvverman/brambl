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
import { usePostCreation } from "@/context/PostCreationContext";
import kyInstance from "@/lib/ky";
import { useInfiniteQuery } from "@tanstack/react-query";
import { CommentsPage } from "@/lib/types";

const squareButton =
  "flex h-16 w-16 flex-shrink-0 items-center justify-center px-0 py-0 active:bg-[hsl(var(--foreground))]/10 focus-visible:outline-none";

const metricButton =
  "flex h-16 items-center px-4 py-0 text-sm font-normal text-muted-foreground";

const iconSize = "size-6 text-[hsl(var(--foreground))]";

interface PostTopBarProps {
  post: any;
}

export default function PostTopBar({ post }: PostTopBarProps) {
  const { user } = useSession();
  const router = useRouter();
  const { state, goToPrev, goToNext } = usePostNavigation();
  const { openDialogWithPost } = usePostCreation();

  // Комменты — реактивно через useInfiniteQuery
  const { data: commentsData } = useInfiniteQuery<CommentsPage>({
    queryKey: ["comments", post.id],
    queryFn: ({ pageParam }) =>
      kyInstance
        .get(
          `/api/posts/${post.id}/comments`,
          pageParam ? { searchParams: { cursor: pageParam } } : {},
        )
        .json<CommentsPage>(),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.previousCursor,
    staleTime: Infinity,
  });

  const commentsCount =
    commentsData?.pages.reduce(
      (acc, page) => acc + page.comments.length,
      0,
    ) ?? post._count?.comments ?? 0;

  const forwardsCount = (post as any)?._count?.forwards ?? 0;
  const viewsCount = post._count?.views ?? 0;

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

  const handleClose = () => {
    if (state.originUrl) {
      router.push(state.originUrl);
    } else {
      router.back();
    }
  };

  const handleFocusCommentInput = () => {
    if (typeof document === "undefined") return;
    const el = document.getElementById(
      `comment-input-${post.id}`,
    ) as HTMLInputElement | HTMLTextAreaElement | null;
    if (el) {
      el.focus();
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleEditPost = () => {
    const categoryNames =
      post.categories?.map((pc: any) => pc.category.name) ?? [];

    openDialogWithPost({
      id: post.id,
      type: post.type,
      title: post.title ?? null,
      content: post.content ?? "",
      attachments: post.attachments ?? [],
      categories: categoryNames,
    });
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
      <div className="flex h-full items-center gap-1">
        <LikeButton
          postId={post.id}
          initialState={{
            likes: post._count.likes,
            isLikedByUser: post.likes.some(
              (like: any) => like.userId === user.id,
            ),
          }}
          iconClassName={iconSize}
          className={metricButton}
        />

        <button type="button" className={metricButton}>
          <RefreshCcw size={24} className={iconSize} />
          <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">
            {forwardsCount}
          </span>
        </button>

        <button type="button" className={metricButton}>
          <SquareArrowUp size={24} className={iconSize} />
        </button>

        <BookmarkButton
          postId={post.id}
          initialState={{
            isBookmarkedByUser: post.bookmarks.some(
              (b: any) => b.userId === user.id,
            ),
          }}
          iconClassName={iconSize}
          className={metricButton}
        />

        <button
          type="button"
          className={metricButton}
          onClick={handleFocusCommentInput}
        >
          <MessageCircle size={24} className={iconSize} />
          <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">
            {commentsCount}
          </span>
        </button>

        <button type="button" className={metricButton}>
          <ChartLine size={24} className={iconSize} />
          <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">
            {viewsCount}
          </span>
        </button>
      </div>

      {/* Заполнитель: растягивается и прижимает правый блок к правому краю */}
      <div className="flex-1" />

      {/* Правый блок: Изменить и Закрыть */}
      <div className="flex h-full">
        <button
          type="button"
          className={squareButton}
          onClick={handleEditPost}
        >
          <SquarePen size={24} className={iconSize} />
        </button>
        <button
          type="button"
          className={squareButton}
          onClick={handleClose}
        >
          <X size={24} className={iconSize} />
        </button>
      </div>
    </div>
  );
}
