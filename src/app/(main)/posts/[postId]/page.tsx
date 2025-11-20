import { validateRequest } from "@/auth";
import PostMediaGallery from "@/components/posts/PostMediaGallery";
import Comments from "@/components/comments/Comments";
import CommentInput from "@/components/comments/CommentInput";
import Linkify from "@/components/Linkify";
import UserAvatar from "@/components/UserAvatar";
import UserTooltip from "@/components/UserTooltip";
import prisma from "@/lib/prisma";
import { getPostDataSelect } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import MasonryGrid from "@/components/MasonryGrid";
import PostTopBar from "@/components/posts/PostTopBar";

interface PageProps {
  params: Promise<{ postId: string }>;
}

const getPost = cache(async (postId: string, loggedInUserId: string) => {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: getPostDataSelect(loggedInUserId),
  });
  if (!post) notFound();
  return post;
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { postId } = await params;
  const { user: loggedInUser } = await validateRequest();
  if (!loggedInUser) return {};
  const post = await getPost(postId, loggedInUser.id);
  return {
    title: `${post.user.displayName}: ${post.content.slice(0, 50)}...`,
  };
}

export default async function Page({ params }: PageProps) {
  const { postId } = await params;
  const { user: loggedInUser } = await validateRequest();
  if (!loggedInUser) {
    return (
      <p className="text-destructive">
        You&apos;re not authorized to view this page.
      </p>
    );
  }

  const post = await getPost(postId, loggedInUser.id);

  // Уникальный просмотр: одна запись на пару (postId, userId)
  await prisma.postView.upsert({
    where: {
      postId_userId: {
        postId,
        userId: loggedInUser.id,
      },
    },
    update: {},
    create: {
      postId,
      userId: loggedInUser.id,
    },
  });

  const similarPosts: any[] = [];
  const isQuote = post.type === "QUOTE";

  return (
    <div className="fixed inset-0 w-full h-full bg-[hsl(var(--background))] flex flex-col">
      {/* Верхнее меню с интерактивными кнопками */}
      <PostTopBar post={post} />

      {/* Контент под меню */}
      <div className="flex flex-1 w-full h-full">
        {/* Слева: для всех постов кроме цитат — галерея + блок автора + masonry.
            Для цитат оставляем только masonry, который занимает всю колонку. */}
        <div className="flex flex-col w-[70%] h-full min-w-0">
          {!isQuote && (
            <div
              className="flex-shrink-0 bg-[hsl(var(--background))] overflow-hidden"
              style={{ height: "70%", margin: 0, padding: 0 }}
            >
              {!!post.attachments.length ? (
                <PostMediaGallery
                  attachments={post.attachments}
                  className="h-full w-full"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No media
                </div>
              )}
            </div>
          )}

          <div className="w-full bg-[hsl(var(--card))] flex flex-col px-4 flex-1 min-h-0">
            {!isQuote && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-light leading-tight py-2">
                <span>{formatRelativeDate(post.createdAt)}</span>
                <span>·</span>
                <span>{post.user.displayName}</span>
                <span>·</span>
                <span>@{post.user.username}</span>
              </div>
            )}
            <MasonryGrid>
              {similarPosts.length === 0 ? (
                <p className="text-muted-foreground">
                  Похожие посты отсутствуют
                </p>
              ) : (
                similarPosts.map((p: any) => (
                  <div
                    key={p.id}
                    className="rounded overflow-hidden border border-border"
                  >
                    <p>{p.title}</p>
                  </div>
                ))
              )}
            </MasonryGrid>
          </div>
        </div>

        {/* Справа: комментарии */}
        <div className="relative flex flex-col w-[30%] h-[calc(100vh-4rem)] min-h-0 bg-[hsl(var(--background))] border-l border-border overflow-hidden">
          {/* Закреплённый сверху первый блок с постом */}
          {post.content && (
            <div className="sticky top-0 z-10 border-b border-border bg-[hsl(var(--card))] px-4 pt-4 pb-3">
              <div className="flex items-start gap-3">
                <UserTooltip user={post.user}>
                  <Link href={`/users/${post.user.username}`}>
                    <UserAvatar
                      avatarUrl={post.user.avatarUrl}
                      size={32}
                    />
                  </Link>
                </UserTooltip>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold">
                      @{post.user.username}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeDate(post.createdAt)}
                    </span>
                  </div>
                  <Linkify>
                    <p className="whitespace-pre-line break-words text-sm leading-snug">
                      {post.content}
                    </p>
                  </Linkify>
                </div>
              </div>
            </div>
          )}

          {/* Скроллируемая полоса с комментариями */}
          <div className="flex-1 min_h-0 overflow-y-auto px-4 pt-3 pb-2">
            <Suspense fallback={<Loader2 className="animate-spin" />}>
              <Comments
                post={post}
                fullView
                showPostAsFirstItem={false}
              />
            </Suspense>
          </div>

          {/* Закреплённый снизу инпут комментария */}
          <div className="sticky bottom-0 border-t border-border px-4 py-2 bg-[hsl(var(--background))]">
            <Suspense fallback={<Loader2 className="animate-spin" />}>
              <CommentInput post={post} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
