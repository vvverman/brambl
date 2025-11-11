"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import PostCreationWizard from "./PostCreationWizard";

export default function PostPublishButtonWithForm() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-full bg-accent text-white hover:opacity-90 px-4 py-2 font-semibold"
      >
        Опубликовать
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-full h-full max-w-none p-0">
          <PostCreationWizard />
        </DialogContent>
      </Dialog>
    </>
  );
}
