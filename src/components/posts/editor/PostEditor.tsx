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
import {
  Cropper,
  type CropperRef,
} from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { Theme } from "@prisma/client";
import { useToast } from "@/components/ui/use-toast";

const ASPECT_RATIOS = [
  { value: 9 / 16, label: "9:16" },
  { value: 3 / 4, label: "3:4" },
  { value: 1, label: "1:1" },
  { value: 4 / 3, label: "4:3" },
];

export default function PostEditor({ onSuccess }: { onSuccess?: () => void } = {}) {
  const { user } = useSession();
  const mutation = useSubmitPostMutation();
  const {
    attachments,
    isUploading,
    addAttachments,
    removeAttachment,
  } = useMediaUpload();

  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(ASPECT_RATIOS[0].value);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<Theme>(Theme.Разное);

  const { toast } = useToast();

  const editor = useEditor({
    immediatelyRender: false,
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

  const onSubmit = async () => {
    try {
      let finalCoverUrl = coverUrl;

      if (croppingImage && cropperRef) {
        const canvas = cropperRef.getCanvas();
        if (canvas) {
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/jpeg"),
          );
          if (blob) {
            const file = new File([blob], "cover.jpeg", {
              type: "image/jpeg",
            });
            finalCoverUrl = await uploadCoverFile(file);
          }
        }
      }

      mutation.mutate(
        {
          content: input,
          mediaUrls: attachments.map((a) => a.url).filter(Boolean),
          coverUrl: finalCoverUrl,
          theme: selectedTheme,
        },
        {
          onSuccess: () => {
            editor?.commands.clearContent();
            setCoverUrl(null);
            setCoverPreview(null);
            setCroppingImage(null);
            setCropperRef(null);
            onSuccess?.();
          },
        },
      );
    } catch (error) {
      toast({
        title: "Ошибка отправки",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const uploadCoverFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("http://localhost:8080/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Upload failed");
    }

    const data = await response.json();
    return data.url;
  };

  const handleCoverClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = false;
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = ((e.target as HTMLInputElement).files || [])[0] || null;
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setCroppingImage(previewUrl);
        setCoverPreview(previewUrl);
      }
    };
    input.click();
  };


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

  return (
    <>
      {croppingImage ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-lg p-4 max-w-lg w-full">
            <h3 className="text-lg font-semibold mb-2">Обрезать обложку</h3>
            <div className="mb-2">
              <select
                className="w-full mb-4 border rounded p-2"
                value={selectedAspectRatio}
                onChange={(e) => setSelectedAspectRatio(Number(e.target.value))}
              >
                {ASPECT_RATIOS.map((ar) => (
                  <option key={ar.value} value={ar.value}>
                    {ar.label}
                  </option>
                ))}
              </select>
              <Cropper
                src={croppingImage}
                aspectRatio={selectedAspectRatio}
                onReady={setCropperRef}
                className="w-full h-80"
                stencilProps={{
                  handlers: true,
                  lines: true,
                }}
              />
            </div>
            <div className="flex justify-end gap-4">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setCroppingImage(null);
                  setCoverPreview(null);
                  setCropperRef(null);
                }}
              >
                Отмена
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (cropperRef) {
                    const canvas = cropperRef.getCanvas();
                    if (canvas) {
                      setCoverPreview(canvas.toDataURL());
                      setCroppingImage(null);
                    }
                  }
                }}
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      ) : (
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
                  setCoverPreview(null);
                  setCoverUrl(null);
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
              <EditorContent
                editor={editor}
                onPaste={(e: ClipboardEvent<HTMLDivElement>) => {
                  const files = Array.from(
                    e.clipboardData.items,
                  )
                    .filter((i) => i.kind === "file")
                    .map((i) => i.getAsFile()) as File[];
                  if (files.length > 0) {
                    addAttachments(files);
                  }
                }}
              />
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

          <label
            htmlFor="theme"
            className="block mb-2 font-medium text-gray-700"
          >
            Тематика
          </label>
          <select
            id="theme"
            className="w-full p-2 mb-4 border rounded text-black"
            value={selectedTheme}
            onChange={(e) => setSelectedTheme(e.target.value as Theme)}
          >
            {Object.values(Theme).map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>

          <div className="flex flex-col gap-2">
            <div
              className={`text-xs ${
                input.length > 666 ? "text-destructive" : "text-muted-foreground"
              }`}
            >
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
                disabled={
                  input.length > 666 ||
                  (!input.trim() &&
                    attachments.filter((a) => a.url).length === 0) ||
                  croppingImage !== null
                }
              >
                Отправить
              </LoadingButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
