import PostPage from "@/components/posts/PostPage";
import { getPostById, getSimilarPostsForPost } from "@/components/posts/actions";
import { notFound } from "next/navigation";

interface PageProps {
  params: { id: string };
}

export default async function Page({ params }: PageProps) {
  const { id } = params;
  const post = await getPostById(id);

  if (!post) {
    notFound();
  }

  const similarPosts = await getSimilarPostsForPost(id);

  return <PostPage post={post} similarPosts={similarPosts} />;
}
