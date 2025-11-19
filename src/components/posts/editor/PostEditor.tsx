"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import LoadingButton from "@/components/LoadingButton";
import UserAvatar from "@/components/UserAvatar";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ImageIcon, Loader2, X } from "lucide-react";
import { ClipboardEvent, useState, useEffect } from "react";
import "./styles.css";
import useMediaUpload from "./useMediaUpload";
import {
  Cropper,
  type CropperRef,
} from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { Theme } from "@prisma/client";
import { useToast } from "@/components/ui/use-toast";
import PostCard from "../PostCard";
import { submitPost } from "./actions";

const ASPECT_RATIOS = [
  { value: 9 / 16, label: "9:16" },
  { value: 3 / 4, label: "3:4" },
  { value: 1, label: "1:1" },
  { value: 4 / 3, label: "4:3" },
];

type Step = 1 | 2 | 3;

export default function PostEditor({ onSuccess }: { onSuccess?: () => void } = {}) {
  const { user } = useSession();
  const {
    attachments,
    isUploading,
    addAttachments,
    removeAttachment,
  } = useMediaUpload();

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

  const [step, setStep] = useState<Step>(1);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [selectedAspectRatio, setSelectedAspectRatio] =
    useState(ASPECT_RATIOS[0].value);
  const [selectedTheme, setSelectedTheme] = useState<Theme>(Theme.Разное);

  useEffect(() => {
    if (attachments.length > 0) {
      const first = attachments.find((a) => a.url);
      if (first && first.url !== coverPreview) {
        setCoverPreview(first.url);
      }
    }
  }, [attachments]);

  const input = editor?.getText({ blockSeparator: "\n" }) || "";

  const validateTextLength = (): string | null => {
    const len = input.trim().length;

    if (selectedAspectRatio === 9 / 16) {
      return null;
    }
    if (!coverPreview) {
      if (len < 1050) return "Текст должен быть не менее 1050 символов без обложки";
    } else if ([3 / 4, 1, 4 / 3].includes(selectedAspectRatio)) {
      if (len < 160) return "Текст должен быть не менее 160 символов для выбранной обложки";
    }
    return null;
  };

  const onSubmit = async () => {
    const error = validateTextLength();
    if (error) {
      toast({ title: "Ошибка", description: error, variant: "destructive" });
      setStep(2);
      return;
    }

    try {
      await submitPost({
        content: input,
        mediaUrls: attachments.map((a) => a.url).filter(Boolean),
        coverUrl: coverPreview ?? undefined,
        theme: selectedTheme,
      });

      editor?.commands.clearContent();
      setCoverPreview(null);
      setCroppingImage(null);
      setCropperRef(null);
      onSuccess?.();

      toast({ title: "Пост создан", variant: "success" });
      setStep(1);
    } catch (e) {
      toast({ title: "Ошибка отправки", description: (e as Error).message, variant: "destructive" });
    }
  };

  const handleCoverClick = () => {
    const inputFile = document.createElement("input");
    inputFile.type = "file";
    inputFile.accept = "image/*";
    inputFile.multiple = false;
    inputFile.onchange = (e) => {
      const file = ((e.target as HTMLInputElement).files || [])[0] || null;
      if (file) {
        setCroppingImage(URL.createObjectURL(file));
        addAttachments([file]);
      }
    };
    inputFile.click();
  };

  const handleNext = () => {
    if (step === 1) {
      if (!coverPreview) {
        toast({ title: "Добавьте обложку или пропустите шаг", variant: "warning" });
      }
      setStep(2);
    } else if (step === 2) {
      const error = validateTextLength();
      if (error) {
        toast({ title: "Ошибка", description: error, variant: "destructive" });
        return;
      }
      setStep(3);
    }
  };

  const handleBack = () => {
    setStep((s) => (s > 1 ? (s - 1) as Step : s));
  };

  return (
    <>
      {croppingImage ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 p-4">
          <div className="bg-[hsl(var(--card))] rounded-lg p-4 max-w-lg w-full">
            <h3 className="text-lg font-semibold mb-2">Обрезать обложку</h3>
            <div className="mb-2">
              <select
                className="w-full mb-4 border rounded p-2 bg-[hsl(var(--background))] text-[hsl(var(--foreground))]"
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
                className="w-full h-80 rounded-lg"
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
        <div className="flex flex-col gap-5 rounded-2xl bg-[hsl(var(--card))] p-5 shadow-sm transition">
          {step === 1 && (
            <>
              {coverPreview && (
                <div className="relative w-full h-60 rounded-lg overflow-hidden mb-4 bg-[hsl(var(--background))]">
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => {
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
                className="mb-4 rounded-md border border-dashed border-border px-4 py-2 text-muted-foreground hover:bg-[hsl(var(--muted))]"
                type="button"
              >
                {coverPreview ? "Изменить обложку" : "Добавить обложку (не обязательно)"}
              </button>
            </>
          )}

          {step === 2 && (
            <>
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
              <div className="text-xs text-muted-foreground mt-2">{input.length} символов</div>
            </>
          )}

          {step === 3 && (
            <>
              <PostCard
                post={{
                  id: "preview",
                  user: {
                    id: user?.id || "0",
                    displayName: user?.displayName || "Preview User",
                    username: user?.username || "previewuser",
                    avatarUrl: user?.avatarUrl || "",
                    _count: { followers: 0 },
                    followers: [],
                  },
                  content: input,
                  coverUrl: coverPreview || null,
                  attachments: [],
                  theme: selectedTheme,
                  likes: [],
                  _count: {
                    comments: 0,
                    likes: 0,
                  },
                  bookmarks: [],
                }}
              />
            </>
          )}

          <div className="flex mt-4 gap-3 justify-between">
            {step > 1 && (
              <button
                onClick={handleBack}
                type="button"
                className="btn btn-secondary"
              >
                Назад
              </button>
            )}

            {step < 3 && (
              <button
                onClick={handleNext}
                type="button"
                className="btn btn-primary"
              >
                Далее
              </button>
            )}

            {step === 3 && (
              <LoadingButton
                onClick={onSubmit}
                loading={isUploading}
                disabled={
                  (!input.trim() &&
                    attachments.filter((a) => a.url).length === 0) ||
                  croppingImage !== null
                }
              >
                Отправить
              </LoadingButton>
            )}
          </div>
        </div>
      )}
    </>
  );
}
