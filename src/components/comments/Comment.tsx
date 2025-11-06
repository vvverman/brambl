import { useSession } from "@/app/(main)/SessionProvider";
import { CommentData } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import UserTooltip from "../UserTooltip";
import Linkify from "../Linkify";
import CommentMoreButton from "./CommentMoreButton";

interface CommentProps {
  comment: CommentData;
  fullView?: boolean;
}

export default function Comment({ comment, fullView }: CommentProps) {
  const { user } = useSession();

  if (fullView) {
    return (
      <div className="flex gap-2 py-3">
        <UserTooltip user={comment.user}>
          <Link href={`/users/${comment.user.username}`}>
            <UserAvatar avatarUrl={comment.user.avatarUrl} size={30} />
          </Link>
        </UserTooltip>
        <div className="flex-1 text-xs">
          <div className="flex gap-1">
            <UserTooltip user={comment.user}>
              <Link
                href={`/users/${comment.user.username}`}
                className="font-bold hover:underline"
              >
                @{comment.user.username}
              </Link>
            </UserTooltip>
            <span className="text-muted-foreground">
              {formatRelativeDate(comment.createdAt)}
            </span>
          </div>
          <p className="mt-1">
            <Linkify>{comment.content}</Linkify>
          </p>
        </div>
        {comment.user.id === user.id && (
          <CommentMoreButton
            comment={comment}
            className="opacity-0 transition-opacity hover:opacity-100"
          />
        )}
      </div>
    );
  }

  return (
    <div className="group/comment flex gap-3 py-3">
      <span className="hidden sm:inline">
        <UserTooltip user={comment.user}>
          <Link href={`/users/${comment.user.username}`}>
            <UserAvatar avatarUrl={comment.user.avatarUrl} size={25} />
          </Link>
        </UserTooltip>
      </span>
      <div>
        <div className="flex items-center gap-1 text-sm">
          <UserTooltip user={comment.user}>
            <Link
              href={`/users/${comment.user.username}`}
              className="font-medium hover:underline"
            >
              @{comment.user.username}
            </Link>
          </UserTooltip>
          <span className="text-muted-foreground">
            {formatRelativeDate(comment.createdAt)}
          </span>
        </div>
        <div className="text-muted-foreground">
          <Linkify>{comment.content}</Linkify>
        </div>
      </div>
      {comment.user.id === user.id && (
        <CommentMoreButton
          comment={comment}
          className="ms-auto opacity-0 transition-opacity group-hover/comment:opacity-100"
        />
      )}
    </div>
  );
}
