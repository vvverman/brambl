"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import PostEditor from "./PostEditor";
import { usePostCreation } from "@/context/PostCreationContext";

export default function PostEditorDialog() {
  const { open, closeDialog } = usePostCreation();

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent>
        <PostEditor onSuccess={closeDialog} />
      </DialogContent>
    </Dialog>
  );
}
