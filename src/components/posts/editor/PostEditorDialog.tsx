"use client";

import { useRef } from "react";
import { usePostCreation } from "@/context/PostCreationContext";
import PostEditorWizard from "./PostEditorWizard";

export default function PostEditorDialog() {
  const { open, closeDialog } = usePostCreation();
  const backdropMouseDownOnSelf = useRef(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      aria-modal="true"
      role="dialog"
      onMouseDown={(e) => {
        backdropMouseDownOnSelf.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownOnSelf.current && e.target === e.currentTarget) {
          closeDialog();
        }
      }}
    >
      <div
        className="flex h-[80vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-border bg-[hsl(var(--background))] text-[hsl(var(--foreground))] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-shrink-0 px-6 pt-6 pb-2">
          <h2 className="m-0 text-xl font-semibold">Создать пост</h2>
          <button
            onClick={closeDialog}
            className="absolute right-5 top-5 text-2xl leading-none text-[hsl(var(--foreground))] hover:text-muted-foreground"
            aria-label="Закрыть диалог"
            type="button"
          >
            &times;
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <PostEditorWizard onSuccess={closeDialog} />
        </div>
      </div>
    </div>
  );
}
