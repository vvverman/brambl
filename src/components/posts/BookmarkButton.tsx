"use client";

import { useToast } from "@/components/ui/use-toast";
import kyInstance from "@/lib/ky";
import { BookmarkInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { QueryKey, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkIcon as Bookmark } from "@/components/icons/lucide-animated/bookmark";

interface BookmarkButtonProps {
  postId: string;
  initialState: BookmarkInfo;
  iconClassName?: string;
}

export default function BookmarkButton({
  postId,
  initialState,
  iconClassName = "size-5",
}: BookmarkButtonProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey: QueryKey = ["bookmark-info", postId];

  const { data } = useQuery<BookmarkInfo>({
    queryKey,
    queryFn: () => kyInstance.get(`/api/posts/${postId}/bookmarks`).json<BookmarkInfo>(),
    initialData: initialState,
    staleTime: Infinity,
  });

  // Защита от undefined - если данных нет, возвращаем пустую кнопку
  if (!data) {
    return <button className="flex items-center gap-2"><Bookmark className={iconClassName} /></button>;
  }

  const { mutate } = useMutation({
    mutationFn: () =>
      data.isBookmarkedByUser
        ? kyInstance.delete(`/api/posts/${postId}/bookmarks`)
        : kyInstance.post(`/api/posts/${postId}/bookmarks`),
    onMutate: async () => {
      toast({
        description: `Пост ${data.isBookmarkedByUser ? "удален из" : "добавлен в"} закладки`,
      });
      await queryClient.cancelQueries({ queryKey });
      const previousState = queryClient.getQueryData<BookmarkInfo>(queryKey);
      queryClient.setQueryData<BookmarkInfo>(queryKey, () => ({
        isBookmarkedByUser: !previousState?.isBookmarkedByUser,
      }));
      return { previousState };
    },
    onError(error, variables, context) {
      queryClient.setQueryData(queryKey, context?.previousState);
      toast({
        variant: "destructive",
        description: "Что-то пошло не так. Попробуйте позже.",
      });
    },
  });

  return (
    <button onClick={() => mutate()} className="flex items-center gap-2">
      <Bookmark
        className={cn(iconClassName, data.isBookmarkedByUser && "fill-primary")}
      />
    </button>
  );
}
