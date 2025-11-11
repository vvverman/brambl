"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import LoadingButton from "@/components/LoadingButton";
import UserAvatar from "@/components/UserAvatar";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ImageIcon, Loader2, X } from "lucide-react";
import { ClipboardEvent, useState } from "react";
import { useSubmitPostMutation } from "./mutations";
import "./styles.css";
import useMediaUpload from "./useMediaUpload";

export default function PostEditor({ onSuccess }: { onSuccess?: () => void } = {}) {
  const { user } = useSession();
  const mutation = useSubmitPostMutation();
  const {
    attachments,
    isUploading,
    addAttachments,
    removeAttachment,
  } = useMediaUpload();

  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: false,
        italic: false,
      }),
      Placeholder.configure({
        placeholder: "What's crack-a-lackin'?",
      }),
    ],
  });

  const input =
    editor?.getText({
      blockSeparator: "\n",
    }) || "";

  function onSubmit() {
    mutation.mutate(
      {
        content: input,
        mediaUrls: attachments.map((a) => a.url).filter(Boolean),
        coverUrl: coverPreview || null,
      },
      {
        onSuccess: () => {
          editor?.commands.clearContent();
          setCover(null);
          setCoverPreview(null);
          onSuccess?.();
        },
      },
    );
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const files = Array.from(e.clipboardData.items)
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile()) as File[];
    if (files.length > 0) {
      addAttachments(files);
    }
  }

  const handleImageClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/*";
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        addAttachments(files);
      }
    };
    input.click();
  };

  const handleCoverClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = false;
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = ((e.target as HTMLInputElement).files || [])[0] || null;
      if (file) {
        setCover(file);
        setCoverPreview(URL.createObjectURL(file));
      }
    };
    input.click();
  };

  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-transparent p-5 shadow-sm transition">
      {coverPreview && (
        <div className="relative w-full h-60 rounded-lg overflow-hidden mb-4">
          <img
            src={coverPreview}
            alt="Cover preview"
            className="w-full h-full object-cover"
          />
          <button
            onClick={() => {
              setCover(null);
              setCoverPreview(null);
            }}
            className="absolute top-2 right-2 rounded-full bg-destructive p-1 hover:bg-destructive/90"
          >
            <X className="size-4 text-white" />
          </button>
        </div>
      )}

      <button
        onClick={handleCoverClick}
        className="mb-4 rounded-md border border-dashed border-muted-foreground px-4 py-2 text-muted-foreground hover:bg-muted/10"
        type="button"
      >
        {coverPreview ? "Изменить обложку" : "Добавить обложку (не обязательно)"}
      </button>

      <div className="flex gap-5">
        <UserAvatar avatarUrl={user?.avatarUrl} />
        <div className="w-full">
          <EditorContent editor={editor} onPaste={onPaste} />
        </div>
      </div>

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {attachments.map((attachment) => (
            <div key={attachment.preview} className="relative w-40 h-40">
              <img
                src={attachment.preview}
                alt="Preview"
                className="w-full h-full rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.style.opacity = "0.5";
                }}
              />
              {attachment.isLoading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50">
                  <Loader2 className="animate-spin text-white" size={24} />
                </div>
              )}
              <button
                onClick={() => removeAttachment(attachment.file)}
                className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 hover:bg-destructive/90"
              >
                <X className="size-4 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className={`text-xs ${input.length > 666 ? "text-destructive" : "text-muted-foreground"}`}>
          {input.length} из 666 символов
        </div>
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handleImageClick}
            className="hover:text-primary transition cursor-pointer"
            disabled={isUploading}
            type="button"
          >
            <ImageIcon className="size-5" />
          </button>

          <LoadingButton
            onClick={onSubmit}
            loading={mutation.isPending}
            disabled={input.length > 666 || (!input.trim() && attachments.filter(a => a.url).length === 0)}
          >
            Отправить
          </LoadingButton>
        </div>
      </div>
    </div>
  );
}
