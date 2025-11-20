"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import { PostData } from "@/lib/types";
import { Loader2, SendHorizonal } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import UserAvatar from "../UserAvatar";
import { useSubmitCommentMutation } from "./mutations";
import { cn } from "@/lib/utils";

interface CommentInputProps {
  post: PostData;
}

const MIN_LENGTH = 50;
const MAX_LENGTH = 640;

export default function CommentInput({ post }: CommentInputProps) {
  const { user } = useSession();
  const [input, setInput] = useState("");

  const mutation = useSubmitCommentMutation(post.id);

  const length = input.length;
  const isBelowMin = length > 0 && length < MIN_LENGTH;
  const isAboveMax = length > MAX_LENGTH;
  const isWithinRange = length >= MIN_LENGTH && length <= MAX_LENGTH;

  const counterText =
    length === 0
      ? "от 50 до 640 символов"
      : length < MIN_LENGTH
        ? `${length}/${MIN_LENGTH}`
        : `${length}/${MAX_LENGTH}`;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!isWithinRange || mutation.isPending) return;

    const content = input.trim();
    if (!content) return;

    mutation.mutate(
      {
        post,
        content,
      },
      {
        onSuccess: () => setInput(""),
      },
    );
  }

  return (
    <div className="w-full">
      <div className="flex w-full items-start gap-2">
        <UserAvatar avatarUrl={user.avatarUrl} size={45} />
        <div className="flex-1">
          <form
            className="flex w-full items-center gap-2"
            onSubmit={onSubmit}
          >
            <Input
              id={`comment-input-${post.id}`}
              placeholder="Напишите комментарий..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-12 rounded-full bg-[hsl(var(--card))]"
            />
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              disabled={!isWithinRange || mutation.isPending}
            >
              {!mutation.isPending ? (
                <SendHorizonal className="h-6 w-6" />
              ) : (
                <Loader2 className="h-6 w-6 animate-spin" />
              )}
            </Button>
          </form>
          <div className="mt-1 text-[11px] text-muted-foreground">
            <span
              className={cn(
                "tabular-nums",
                length === 0
                  ? "opacity-70"
                  : isWithinRange && !isAboveMax
                    ? "text-emerald-500"
                    : "text-destructive",
              )}
            >
              {counterText}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
