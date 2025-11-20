"use client";

import { useState, ReactNode, MouseEvent } from "react";
import { PostData } from "@/lib/types";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import DeletePostDialog from "./DeletePostDialog";
import { usePostCreation } from "@/context/PostCreationContext";
import kyInstance from "@/lib/ky";
import { useToast } from "@/components/ui/use-toast";

interface PostContextMenuProps {
  post: PostData;
  children: ReactNode;
}

export default function PostContextMenu({
  post,
  children,
}: PostContextMenuProps) {
  const { openDialogWithPost } = usePostCreation();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleLikeFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    (async () => {
      try {
        const alreadyLiked = (post.likes ?? []).length > 0;
        if (alreadyLiked) {
          await kyInstance.delete(`/api/posts/${post.id}/likes`);
        } else {
          await kyInstance.post(`/api/posts/${post.id}/likes`);
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          description: "Не удалось обновить лайк. Попробуйте позже.",
        });
      }
    })();
  };

  const handleBookmarkFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    (async () => {
      try {
        await kyInstance.post(`/api/posts/${post.id}/bookmarks`);
        toast({
          description: "Пост добавлен в закладки",
        });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          description: "Не удалось добавить в закладки. Попробуйте позже.",
        });
      }
    })();
  };

  const handleShareFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    (async () => {
      try {
        const url = `${window.location.origin}/posts/${post.id}`;
        if (navigator.share) {
          await navigator.share({ url });
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          toast({ description: "Ссылка на пост скопирована в буфер" });
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          description: "Не удалось поделиться постом.",
        });
      }
    })();
  };

  const handleForwardFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toast({ description: "Пересылка постов пока не реализована." });
  };

  const handleEditFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const categoryNames =
      post.categories?.map((pc) => pc.category.name) ?? [];

    openDialogWithPost({
      id: post.id,
      type: post.type,
      title: post.title ?? null,
      content: post.content ?? "",
      attachments: post.attachments ?? [],
      categories: categoryNames,
    });
  };

  const handleDeleteFromMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteDialogOpen(true);
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>

        <ContextMenuContent
          className="
            w-max
            border border-border
            rounded-xl
            bg-[color-mix(in_srgb,hsl(var(--card))_90%,transparent)]
            backdrop-blur-sm
            py-2
            px-2
            overflow-hidden
          "
        >
          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              focus:bg-accent focus:text-accent-foreground
            "
            onClick={handleLikeFromMenu}
          >
            Лайкнуть
          </ContextMenuItem>

          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              focus:bg-accent focus:text-accent-foreground
              mt-1
            "
            onClick={handleBookmarkFromMenu}
          >
            В избранное
          </ContextMenuItem>

          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              focus:bg-accent focus:text-accent-foreground
              mt-1
            "
            onClick={handleShareFromMenu}
          >
            Поделиться
          </ContextMenuItem>

          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              focus:bg-accent focus:text-accent-foreground
              mt-1
            "
            onClick={handleForwardFromMenu}
          >
            Переслать
          </ContextMenuItem>

          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              focus:bg-accent focus:text-accent-foreground
              mt-1
            "
            onClick={handleEditFromMenu}
          >
            Изменить
          </ContextMenuItem>

          <ContextMenuItem
            inset
            className="
              px-3 py-1.5
              text-sm
              leading-none
              rounded-md
              cursor-pointer
              text-destructive
              focus:bg-destructive/10 focus:text-destructive
              mt-1
            "
            onClick={handleDeleteFromMenu}
          >
            Удалить
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <DeletePostDialog
        post={post}
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
}
