"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import PostEditor from "./PostEditor";
import { useState } from "react";

export default function PostEditorDialog() {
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
        <DialogContent>
          <PostEditor onSuccess={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
