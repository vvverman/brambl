"use client";

import { useToast } from "@/components/ui/use-toast";
import kyInstance from "@/lib/ky";
import { BookmarkInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { BookmarkIcon as Bookmark } from "@/components/icons/lucide-animated/bookmark";

interface BookmarkButtonProps {
  postId: string;
  initialState: BookmarkInfo;
  iconClassName?: string;
  className?: string;
}

export default function BookmarkButton({
  postId,
  initialState,
  iconClassName = "size-5",
  className,
}: BookmarkButtonProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey: QueryKey = ["bookmark-info", postId];

  const { data } = useQuery<BookmarkInfo>({
    queryKey,
    queryFn: () =>
      kyInstance
        .get(`/api/posts/${postId}/bookmarks`)
        .json<BookmarkInfo>(),
    initialData: initialState,
    staleTime: Infinity,
  });

  const info = data ?? initialState;

  const { mutate } = useMutation({
    mutationFn: () =>
      info.isBookmarkedByUser
        ? kyInstance.delete(`/api/posts/${postId}/bookmarks`)
        : kyInstance.post(`/api/posts/${postId}/bookmarks`),
    onMutate: async () => {
      toast({
        description: `Пост ${
          info.isBookmarkedByUser ? "удален из" : "добавлен в"
        } закладки`,
      });
      await queryClient.cancelQueries({ queryKey });
      const previousState =
        queryClient.getQueryData<BookmarkInfo>(queryKey) ?? info;
      queryClient.setQueryData<BookmarkInfo>(queryKey, () => ({
        isBookmarkedByUser: !previousState.isBookmarkedByUser,
      }));
      return { previousState };
    },
    onError(error, variables, context) {
      if (context?.previousState) {
        queryClient.setQueryData(queryKey, context.previousState);
      }
      toast({
        variant: "destructive",
        description: "Что-то пошло не так. Попробуйте позже.",
      });
    },
  });

  return (
    <button
      onClick={() => mutate()}
      className={cn(
        "flex items-center justify-center",
        className,
      )}
    >
      <Bookmark
        className={cn(
          iconClassName,
          info.isBookmarkedByUser && "fill-primary",
        )}
      />
    </button>
  );
}
