import PostPage from "@/components/posts/PostPage";
import { getPostById } from "@/components/posts/actions";
import { notFound } from "next/navigation";

interface PageProps {
  params: { id: string };
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const post = await getPostById(id);
  console.log("Loaded post:", post);
  if (!post) {
    notFound();
  }
  return <PostPage post={post} />;
}
