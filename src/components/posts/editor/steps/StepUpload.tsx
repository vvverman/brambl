"use client";

import { DndContext, DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PostEditorType } from "../postEditorHelpers";

interface StepUploadProps {
  attachments: FileWithPreview[];
  setAttachments: (files: FileWithPreview[]) => void;
  onNext: () => void;
  onPrev: () => void;
  maxFiles?: number;
  autoNextOnFirst?: boolean;
  hideNext?: boolean;
  postType: PostEditorType;
}

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image" | "video";
}

function SortableItem({
  id,
  preview,
  kind,
  onRemove,
}: {
  id: string;
  preview: string;
  kind: "image" | "video";
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "relative rounded-xl p-2 shadow w-[180px] flex flex-col items-center",
        "bg-[hsl(var(--card))] border border-border overflow-hidden",
      )}
    >
      <Button
        size="icon"
        variant="ghost"
        className="absolute top-2 right-2 z-10 bg-[hsl(var(--background))]/70 hover:bg-destructive/80"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        aria-label="Удалить"
        tabIndex={0}
      >
        <X className="h-5 w-5" />
      </Button>
      <CardContent className="flex items-center justify-center p-0 w-full bg-[hsl(var(--background))]">
        {kind === "image" ? (
          <img
            src={preview}
            alt="preview"
            className="rounded-md w-full"
            style={{
              maxHeight: 250,
              objectFit: "contain",
              pointerEvents: "none",
              userSelect: "none",
            }}
            draggable={false}
          />
        ) : (
          <video
            src={preview}
            className="rounded-md w-full"
            style={{
              maxHeight: 250,
              objectFit: "cover",
              pointerEvents: "none",
              userSelect: "none",
            }}
            muted
            playsInline
            autoPlay
            loop
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function StepUpload({
  attachments,
  setAttachments,
  onNext,
  onPrev,
  maxFiles,
  autoNextOnFirst = false,
  hideNext = false,
  postType,
}: StepUploadProps) {
  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (!event.target.files) return;

    let incoming = Array.from(event.target.files).filter(
      (file) =>
        file.type.startsWith("image/") || file.type.startsWith("video/"),
    );

    // Для клипов и кругов разрешаем только видео
    if (postType === "clip" || postType === "circle") {
      incoming = incoming.filter((file) => file.type.startsWith("video/"));
      if (!incoming.length) {
        alert(
          postType === "clip"
            ? "Для клипа можно добавить только видеофайл"
            : "Для круга можно добавить только видеофайл",
        );
      }
    }

    let allowed = incoming;
    if (typeof maxFiles === "number") {
      const freeSlots = Math.max(0, maxFiles - attachments.length);
      if (freeSlots <= 0) {
        return;
      }
      allowed = incoming.slice(0, freeSlots);
    }

    const newFiles = allowed.map((file) => {
      const url = URL.createObjectURL(file);
      return {
        id: url,
        file,
        preview: url,
        type: file.type.startsWith("video/")
          ? ("video" as const)
          : ("image" as const),
      };
    });

    if (!newFiles.length) {
      event.target.value = "";
      return;
    }

    const nextAttachments = [...attachments, ...newFiles];
    setAttachments(nextAttachments);

    // Автопереход после первого файла:
    // - для моментов: на StepMomentEdit
    // - для клипов/кругов: на StepClipEdit (обрезка по длительности)
    if (autoNextOnFirst && nextAttachments.length > 0) {
      onNext();
    }

    event.target.value = "";
  }

  function handleRemove(id: string) {
    setAttachments(attachments.filter((f) => f.id !== id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = attachments.findIndex((f) => f.id === active.id);
      const newIndex = attachments.findIndex((f) => f.id === over.id);
      setAttachments(arrayMove(attachments, oldIndex, newIndex));
    }
  }

  const reachedMax =
    typeof maxFiles === "number" && attachments.length >= maxFiles;

  const canGoNext = attachments.length > 0;

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 mb-4">
        <label htmlFor="upload-input">
          <Button
            asChild
            variant="outline"
            className="cursor-pointer"
            disabled={reachedMax}
          >
            <span>
              Выбрать файлы
              <input
                id="upload-input"
                type="file"
                multiple={
                  typeof maxFiles === "number" ? maxFiles > 1 : true
                }
                accept={
                  postType === "clip" || postType === "circle"
                    ? "video/*"
                    : "image/*,video/*"
                }
                onChange={onFileChange}
                hidden
              />
            </span>
          </Button>
        </label>
        <span className="text-lg font-semibold text-[hsl(var(--foreground))]">
          Число файлов: {attachments.length}
          {typeof maxFiles === "number" ? ` / ${maxFiles}` : ""}
        </span>
      </div>
      <DndContext onDragEnd={handleDragEnd}>
        <SortableContext
          items={attachments.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex gap-4 flex-wrap">
            {attachments.map((file) => (
              <SortableItem
                key={file.id}
                id={file.id}
                preview={file.preview}
                kind={file.type}
                onRemove={() => handleRemove(file.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <div className="flex justify-between mt-8">
        <Button variant="outline" size="lg" onClick={onPrev}>
          Назад
        </Button>
        {!hideNext && (
          <Button onClick={onNext} size="lg" disabled={!canGoNext}>
            Далее
          </Button>
        )}
      </div>
    </div>
  );
}
