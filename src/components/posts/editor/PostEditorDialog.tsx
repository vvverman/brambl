"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import PostEditor from "./PostEditor";
import { usePostCreation } from "@/context/PostCreationContext";

export default function PostEditorDialog() {
  const { open, closeDialog } = usePostCreation();

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent>
        {/* Если заголовок не нужен визуально, можно раскомментировать VisuallyHidden */}
        {/* <VisuallyHidden> */}
          <DialogTitle>Создать пост</DialogTitle>
        {/* </VisuallyHidden> */}

        <PostEditor onSuccess={closeDialog} />
      </DialogContent>
    </Dialog>
  );
}
