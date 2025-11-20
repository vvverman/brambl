import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";
import { getPostDataSelect } from "@/lib/types";
import Post from "@/components/posts/Post";
import { Loader2 } from "lucide-react";
import { Metadata } from "next";
import { cache, Suspense } from "react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getPostsWithTag = cache(async (slug: string, loggedInUserId?: string) => {
  const posts = await prisma.post.findMany({
    where: {
      content: {
        contains: `#${slug}`,
        mode: "insensitive",
      },
    },
    include: {
      ...getPostDataSelect(loggedInUserId),
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 20,
  });

  return posts;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `#${slug}`,
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const { user: loggedInUser } = await validateRequest();

  if (!loggedInUser) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-destructive">You&apos;re not authorized to view this page.</p>
      </div>
    );
  }

  const posts = await getPostsWithTag(slug, loggedInUser.id);
  const postIds = posts.map((post) => post.id);

  return (
    <div className="space-y-4 p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">#{slug}</h1>
      <Suspense fallback={<Loader2 className="animate-spin mx-auto block" />}>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <Post
                key={post.id}
                post={post}
                collectionKey={`tag:${slug}`}
                postIds={postIds}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            No posts with this tag yet.
          </p>
        )}
      </Suspense>
    </div>
  );
}
