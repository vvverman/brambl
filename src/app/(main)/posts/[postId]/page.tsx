import { validateRequest } from "@/auth";
import PostActions from "@/components/posts/PostActions";
import PostMediaGallery from "@/components/posts/PostMediaGallery";
import Comments from "@/components/comments/Comments";
import CommentInput from "@/components/comments/CommentInput";
import Linkify from "@/components/Linkify";
import UserAvatar from "@/components/UserAvatar";
import UserTooltip from "@/components/UserTooltip";
import prisma from "@/lib/prisma";
import { getPostDataSelect } from "@/lib/types";
import { Loader2, X, ArrowLeft, ArrowRight, Heart, MessageCircle, Eye, Repeat2, Share2 } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import MasonryGrid from "@/components/MasonryGrid";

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

  // Пока пустой массив - нужно будет наполнить реальными похожими постами
  const similarPosts = [];

  const postTitle =
    post.content.length > 70
      ? post.content.slice(0, 65) + '...'
      : post.content;

  return (
    <div className="fixed inset-0 w-full h-full bg-[#111] flex flex-col">
      {/* Верхнее меню shadcn */}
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
          <div className="flex items-center gap-2">
            <Heart className="h-7 w-7" />
            <span className="text-lg">{post._count.likes}</span>
          </div>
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
          <Button variant="ghost" size="icon">
            <Share2 className="h-7 w-7" />
          </Button>
        </div>
        <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
        <div className="flex items-center flex-1 min-w-0 h-full px-2">
          <span className="font-bold text-lg truncate w-full">
            {postTitle}
          </span>
        </div>
        <Separator orientation="vertical" className="h-full w-px bg-gray-700 mx-4" />
        <Button variant="ghost" size="icon" className="w-16 h-16 flex items-center justify-center" asChild>
          <Link href="/">
            <X className="h-8 w-8" />
          </Link>
        </Button>
      </div>

      {/* Контент под меню */}
      <div className="flex flex-1 w-full h-full">
        {/* Слева: галерея + блок автора + masonry */}
        <div className="flex flex-col w-[70%] h-full min-w-0">
          <div className="flex-shrink-0 bg-black overflow-hidden" style={{ height: "70%", borderRadius: "0", margin: 0 }}>
            {!!post.attachments.length ? (
              <PostMediaGallery attachments={post.attachments} className="h-full w-full object-contain" />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No media
              </div>
            )}
          </div>
          {/* Новый блок с датой и автором */}
          <div className="w-full bg-[hsl(var(--card))] flex flex-col px-4 mb-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-light leading-tight py-2">
              <span>{formatRelativeDate(post.createdAt)}</span>
              <span>·</span>
              <span>{post.user.displayName}</span>
              <span>·</span>
              <span>@{post.user.username}</span>
            </div>
            {/* MasonryGrid */}
            <MasonryGrid>
              {similarPosts.length === 0 ? (
                <p className="text-muted-foreground">Похожие посты отсутствуют</p>
              ) : (
                similarPosts.map((p: any) => (
                  <div key={p.id} className="rounded overflow-hidden border border-borderstroke">
                    {/* Здесь ваш рендеринг внутри masonry */}
                    <p>{p.title}</p>
                  </div>
                ))
              )}
            </MasonryGrid>
          </div>
        </div>
        {/* Справа: комментарии */}
        <div className="flex flex-col w-[30%] h-full min-h-0 bg-[hsl(var(--card))] border-l border-borderstroke">
          <div className="overflow-y-auto flex-1 min-h-0 px-4 pt-4 pb-2">
            <div className="space-y-3">
              {post.content && (
                <div className="p-2 border rounded-lg bg-muted/50 mb-3">
                  <div className="flex items-start gap-3">
                    <UserTooltip user={post.user}>
                      <Link href={`/users/${post.user.username}`}>
                        <UserAvatar avatarUrl={post.user.avatarUrl} size={32} />
                      </Link>
                    </UserTooltip>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold">@{post.user.username}</span>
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
              <Suspense fallback={<Loader2 className="animate-spin" />}>
                <Comments post={post} fullView showPostAsFirstItem={false} />
              </Suspense>
            </div>
          </div>
          <div className="border-t border-borderstroke px-4 py-2">
            <PostActions post={post} />
            <Suspense fallback={<Loader2 className="animate-spin" />}>
              <CommentInput post={post} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
