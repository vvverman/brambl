import { validateRequest } from "@/auth";
import PostActions from "@/components/posts/PostActions";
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
import Image from "next/image";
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
  const { user } = await validateRequest();

  if (!user) return {};

  const post = await getPost(postId, user.id);

  return {
    title: `${post.user.displayName}: ${post.content.slice(0, 50)}...`,
  };
}

export default async function Page({ params }: PageProps) {
  const { postId } = await params;
  const { user } = await validateRequest();

  if (!user) {
    return (
      <p className="text-destructive">
        You&apos;re not authorized to view this page.
      </p>
    );
  }

  const post = await getPost(postId, user.id);
  const firstMedia = post.attachments[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      {/* Close button outside modal */}
      <div className="absolute right-5 top-5">
        <Link href="/" className="text-white hover:text-gray-300">
          <X className="size-6" />
        </Link>
      </div>

      {/* Modal - 2/3 width, center */}
      <div className="flex h-[90vh] w-2/3 flex-col rounded-lg bg-[#f5f5f5] shadow-lg dark:bg-[#212328]">
        {/* Content area with media and comments */}
        <div className="flex flex-1 min-h-0">
          {/* Left - Media */}
          <div className="hidden w-1/2 items-center justify-center bg-black lg:flex">
            {firstMedia ? (
              firstMedia.type === "IMAGE" ? (
                <Image
                  src={firstMedia.url}
                  alt="Post image"
                  width={800}
                  height={800}
                  className="h-full w-full object-contain"
                />
              ) : (
                <video
                  src={firstMedia.url}
                  className="h-full w-full object-contain"
                />
              )
            ) : (
              <div className="text-muted-foreground">No media</div>
            )}
          </div>

          {/* Right - Comments section */}
          {/* Right - Comments section */}
          <div className="flex flex-1 flex-col">
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 border-b border-borderstroke">

              {/* All comments */}
              <div className="pt-0 space-y-3">
                <Suspense fallback={<Loader2 className="animate-spin" />}>
                  <Comments post={post} fullView showPostAsFirstItem={Boolean(post.content)} />
                </Suspense>
              </div>
            </div>

            {/* Actions & Comment input */}
            <div className="border-t border-borderstroke p-5 space-y-4">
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
