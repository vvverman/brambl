"use client";

import { ReactNode } from "react";
import { useSession } from "@/app/(main)/SessionProvider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface FollowerInfo {
  followers: number;
  isFollowedByUser: boolean;
}

interface UserTooltipProps {
  user: any;
  children: ReactNode;
}

export default function UserTooltip({ user, children }: UserTooltipProps) {
  const { user: loggedInUser } = useSession();

  const rawFollowers = user.followers ?? [];
  const followersCount = user._count?.followers ?? rawFollowers.length ?? 0;

  const followerState: FollowerInfo = {
    followers: followersCount,
    isFollowedByUser: !!rawFollowers.some(
      ({ followerId }: any) => followerId === loggedInUser?.id,
    ),
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className="flex flex-col gap-1 text-xs">
          <span className="font-semibold">{user.displayName}</span>
          <span className="text-muted-foreground">@{user.username}</span>
          <span className="text-muted-foreground">
            Подписчики: {followerState.followers}
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
