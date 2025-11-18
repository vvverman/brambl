"use client";

import { useToast } from "@/components/ui/use-toast";
import kyInstance from "@/lib/ky";
import { LikeInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { QueryKey, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HeartIcon as Heart } from "@/components/icons/lucide-animated/heart";

interface LikeButtonProps {
  postId: string;
  initialState: LikeInfo;
  iconClassName?: string;
  className?: string;
}

export default function LikeButton({
  postId,
  initialState,
  iconClassName = "size-5",
  className,
}: LikeButtonProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey: QueryKey = ["like-info", postId];

  const { data } = useQuery<LikeInfo>({
    queryKey,
    queryFn: () => kyInstance.get(`/api/posts/${postId}/likes`).json<LikeInfo>(),
    initialData: initialState,
    staleTime: Infinity,
  });

  const likeInfo: LikeInfo = data ?? initialState;

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const current = queryClient.getQueryData<LikeInfo>(queryKey) ?? likeInfo;
      return current.isLikedByUser
        ? kyInstance.delete(`/api/posts/${postId}/likes`)
        : kyInstance.post(`/api/posts/${postId}/likes`);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previousState =
        queryClient.getQueryData<LikeInfo>(queryKey) ?? likeInfo;
      queryClient.setQueryData<LikeInfo>(queryKey, () => ({
        likes:
          (previousState.likes || 0) + (previousState.isLikedByUser ? -1 : 1),
        isLikedByUser: !previousState.isLikedByUser,
      }));
      return { previousState };
    },
    onError(error, variables, context) {
      if (context?.previousState) {
        queryClient.setQueryData(queryKey, context.previousState);
      }
      console.error(error);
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
        "flex items-center justify-center gap-1",
        className,
      )}
      disabled={isPending}
    >
      <Heart
        className={cn(
          iconClassName,
          likeInfo.isLikedByUser && "fill-red-500 text-red-500",
        )}
      />
      <span className="text-sm font-medium tabular-nums">
        {likeInfo.likes}
      </span>
    </button>
  );
}
