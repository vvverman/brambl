"use client";

import { useEffect } from "react";
import { useDroppable, DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from '@dnd-kit/utilities';
import { useState } from "react";

interface StepUploadProps {
  attachments: FileWithPreview[];
  setAttachments: (files: FileWithPreview[]) => void;
}

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image"; // убрали видео из типа
}

function SortableItem({ id, preview, onRemove }: { id: string; preview: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative w-32 h-32 rounded-lg overflow-hidden border border-gray-300">
      <img src={preview} alt="preview" className="w-full h-full object-cover" />
      <button
        onClick={onRemove}
        className="absolute top-1 right-1 text-white bg-red-600 rounded-full px-1 hover:bg-red-700"
        type="button"
      >
        ×
      </button>
    </div>
  );
}

export default function StepUpload({ attachments, setAttachments }: StepUploadProps) {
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
      .filter(file => file.type.startsWith("image")) // разрешаем только изображения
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
    <div>
      <input type="file" multiple accept="image/*" onChange={onFileChange} className="mb-4" />
      <DndContext onDragEnd={handleDragEnd}>
        <SortableContext items={files.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <div className="flex gap-4 flex-wrap">
            {files.map((file) => (
              <SortableItem key={file.id} id={file.id} preview={file.preview} onRemove={() => handleRemove(file.id)} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
