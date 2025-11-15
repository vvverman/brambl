"use client";

import { useEffect } from "react";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from '@dnd-kit/utilities';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepUploadProps {
  attachments: FileWithPreview[];
  setAttachments: (files: FileWithPreview[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image";
}

function SortableItem({ id, preview, onRemove }: { id: string; preview: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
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
      className={cn("relative bg-muted/50 rounded-xl p-2 shadow w-[180px] flex flex-col items-center", "overflow-hidden")}
    >
      <Button
        size="icon"
        variant="ghost"
        className="absolute top-2 right-2 z-10 bg-muted/70 hover:bg-destructive/80"
        onClick={onRemove}
        aria-label="Удалить"
      >
        <X className="h-5 w-5" />
      </Button>
      <CardContent className="flex items-center justify-center p-0 w-full">
        <img
          src={preview}
          alt="preview"
          className="rounded-md w-full"
          style={{
            maxHeight: 250,
            objectFit: "contain",
            background: "#222",
            pointerEvents: "none",
            userSelect: "none"
          }}
          draggable={false}
        />
      </CardContent>
    </Card>
  );
}

export default function StepUpload({ attachments, setAttachments, onNext, onPrev }: StepUploadProps) {
  const [files, setFiles] = useState<FileWithPreview[]>(attachments);

  useEffect(() => {
    setFiles(attachments);
  }, [attachments]);

  useEffect(() => {
    setAttachments(files);
  }, [files, setAttachments]);

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (!event.target.files) return;
    const newFiles = Array.from(event.target.files)
      .filter(file => file.type.startsWith("image"))
      .map((file) => ({
        id: URL.createObjectURL(file),
        file,
        preview: URL.createObjectURL(file),
        type: "image",
      }));
    setFiles((prev) => [...prev, ...newFiles]);
  }

  function handleRemove(id: string) {
    setFiles(files.filter((f) => f.id !== id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = files.findIndex(f => f.id === active.id);
      const newIndex = files.findIndex(f => f.id === over.id);
      setFiles((files) => arrayMove(files, oldIndex, newIndex));
    }
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 mb-4">
        <label htmlFor="upload-input">
          <Button asChild variant="outline" className="cursor-pointer">
            <span>
              Выбрать файлы
              <input id="upload-input" type="file" multiple accept="image/*" onChange={onFileChange} hidden />
            </span>
          </Button>
        </label>
        <span className="text-lg font-semibold">Число файлов: {files.length}</span>
      </div>
      <DndContext onDragEnd={handleDragEnd}>
        <SortableContext items={files.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <div className="flex gap-4 flex-wrap">
            {files.map((file) => (
              <SortableItem key={file.id} id={file.id} preview={file.preview} onRemove={() => handleRemove(file.id)} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <div className="flex justify-between mt-8">
        <Button
          variant="outline"
          size="lg"
          onClick={onPrev}
        >
          Назад
        </Button>
        <Button
          onClick={onNext}
          size="lg"
          disabled={files.length === 0}
        >
          Далее
        </Button>
      </div>
    </div>
  );
}
