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
  params: Promise<{ momentId: string }>;
}

// Достаём момент + связанный Post.
// Если Post ещё не создан (старые моменты), создаём его "лениво" и привязываем.
const getMomentWithPost = cache(async (momentId: string, loggedInUserId: string) => {
  const baseMoment = await prisma.moment.findUnique({
    where: { id: momentId },
    include: {
      post: {
        select: getPostDataSelect(loggedInUserId),
      },
    },
  });

  if (!baseMoment) {
    notFound();
  }

  if (baseMoment.post) {
    return baseMoment;
  }

  // Старый момент без связанного Post: создаём Post на лету и привязываем
  const createdPost = await prisma.post.create({
    data: {
      userId: baseMoment.userId,
      type: "MOMENT", // легаси-поле
      kind: "MOMENT",
      format: baseMoment.mediaType === "VIDEO" ? "VIDEO" : "PHOTO",
      content: (baseMoment.text ?? "").toString(),
      title: null,
      aspectRatio: "VERTICAL_9_16",
      attachments: {
        create: [
          {
            type: baseMoment.mediaType,
            url: baseMoment.mediaUrl,
          },
        ],
      },
    },
    select: getPostDataSelect(loggedInUserId),
  });

  const updatedMoment = await prisma.moment.update({
    where: { id: momentId },
    data: {
      postId: createdPost.id,
    },
    include: {
      post: {
        select: getPostDataSelect(loggedInUserId),
      },
    },
  });

  return updatedMoment;
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { momentId } = await params;
  const { user: loggedInUser } = await validateRequest();
  if (!loggedInUser) return {};

  const moment = await getMomentWithPost(momentId, loggedInUser.id);
  const post = moment.post;

  const base = post.content ?? "";
  const preview = base.length > 50 ? base.slice(0, 50) + "..." : base;

  return {
    title: `${post.user.displayName}: ${preview || "Момент"}`,
  };
}

export default async function Page({ params }: PageProps) {
  const { momentId } = await params;
  const { user: loggedInUser } = await validateRequest();
  if (!loggedInUser) {
    return (
      <p className="text-destructive">
        You&apos;re not authorized to view this page.
      </p>
    );
  }

  const moment = await getMomentWithPost(momentId, loggedInUser.id);
  const post = moment.post;

  // Считаем просмотр именно момента (MomentView)
  await prisma.momentView.upsert({
    where: {
      userId_momentId: {
        userId: loggedInUser.id,
        momentId,
      },
    },
    update: {},
    create: {
      userId: loggedInUser.id,
      momentId,
    },
  });

  const similarPosts: any[] = [];
  const isQuote = post.type === "QUOTE";

  return (
    <div className="fixed inset-0 w-full h-full bg-[hsl(var(--background))] flex flex-col">
      {/* Верхнее меню с интерактивными кнопками — то же, что у обычного поста */}
      <PostTopBar post={post} />

      {/* Контент под меню */}
      <div className="flex flex-1 w-full h-full">
        {/* Слева: как на странице поста — галерея + мета + masonry */}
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

        {/* Справа: блок поста + комментарии, как на обычной странице поста */}
        <div className="relative flex flex-col w-[30%] h-[calc(100vh-4rem)] min-h-0 bg-[hsl(var(--background))] border-l border-border overflow-hidden">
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

          <div className="flex-1 min_h-0 overflow-y-auto px-4 pt-3 pb-2">
            <Suspense fallback={<Loader2 className="animate-spin" />}>
              <Comments
                post={post}
                fullView
                showPostAsFirstItem={false}
              />
            </Suspense>
          </div>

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
