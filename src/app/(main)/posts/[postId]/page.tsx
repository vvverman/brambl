import { validateRequest } from "@/auth";
import PostActions from "@/components/posts/PostActions";
import PostMediaGallery from "@/components/posts/PostMediaGallery";
import Comments from "@/components/comments/Comments";
import CommentInput from "@/components/comments/CommentInput";
import Linkify from "@/components/Linkify";
import UserAvatar from "@/components/UserAvatar";
import UserTooltip from "@/components/UserTooltip";
import prisma from "@/lib/prisma";
import { getPostDataInclude } from "@/lib/types";
import { Loader2, X } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";

interface PageProps {
  params: Promise<{ postId: string }>;
}

const getPost = cache(async (postId: string, loggedInUserId: string) => {
  const post = await prisma.post.findUnique({
    where: {
      id: postId,
    },
    include: getPostDataInclude(loggedInUserId),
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      {/* Close button outside modal */}
      <div className="absolute right-5 top-5">
        <Link href="/" className="text-white hover:text-gray-300">
          <X className="size-6" />
        </Link>
      </div>

      {/* Modal - dynamic height, max 90vh, center */}
      <div className="flex max-h-[90vh] w-2/3 flex-col rounded-lg bg-[#f5f5f5] shadow-lg dark:bg-[#212328] overflow-hidden">
        {/* Content area with media and comments */}
        <div className="flex flex-1 min-h-0">
          {/* Left - Media */}
          <div className="hidden w-1/2 flex-col bg-black lg:flex relative overflow-y-auto">
            {!!post.attachments.length && (
              <PostMediaGallery attachments={post.attachments} className="rounded-none mt-0" />
            )}
            {!post.attachments.length && (
              <div className="text-muted-foreground p-5">No media</div>
            )}
          </div>

          {/* Right - Comments section */}
          <div className="flex flex-1 flex-col">
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 border-b border-borderstroke min-h-0">
              <div className="space-y-3">
                {/* Post content as first "comment" */}
                {post.content && (
                  <div className="p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-start gap-3">
                      <UserTooltip user={post.user}>
                        <Link href={`/users/${post.user.username}`}>
                          <UserAvatar avatarUrl={post.user.avatarUrl} size={40} />
                        </Link>
                      </UserTooltip>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold">@{post.user.username}</span>
                          <span className="text-sm text-muted-foreground">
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

                {/* All comments */}
                <Suspense fallback={<Loader2 className="animate-spin" />}>
                  <Comments post={post} fullView showPostAsFirstItem={false} />
                </Suspense>
              </div>
            </div>

            {/* Actions & Comment input */}
            <div className="border-t border-borderstroke p-5 space-y-4 shrink-0">
              <PostActions post={post} />
              <Suspense fallback={<Loader2 className="animate-spin" />}>
                <CommentInput post={post} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
