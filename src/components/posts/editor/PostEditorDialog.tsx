"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import PostEditorWizard from "./PostEditorWizard";
import { usePostCreation } from "@/context/PostCreationContext";

export default function PostEditorDialog() {
  const { open, closeDialog } = usePostCreation();

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent className="max-w-4xl">
        <DialogTitle>Создать пост</DialogTitle>
        <PostEditorWizard onSuccess={closeDialog} />
      </DialogContent>
    </Dialog>
  );
}
