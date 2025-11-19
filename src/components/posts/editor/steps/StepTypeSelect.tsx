"use client";

import { Button } from "@/components/ui/button";

type PostEditorType = "quote" | "article" | "photo" | "video" | "moment" | "clip";

interface StepTypeSelectProps {
  selected: PostEditorType;
  setSelected: (value: PostEditorType) => void;
}

const TYPES: { key: PostEditorType; label: string }[] = [
  { key: "quote", label: "Цитата" },
  { key: "article", label: "Статья" },
  { key: "photo", label: "Фото" },
  { key: "video", label: "Видео" },
  { key: "moment", label: "Момент" },
  { key: "clip", label: "Клип" },
];

export default function StepTypeSelect({ selected, setSelected }: StepTypeSelectProps) {
  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <h2 className="text-2xl font-bold mb-4">Выберите тип поста</h2>
      <div className="flex flex-col gap-6">
        {TYPES.map((type) => (
          <Button
            key={type.key}
            variant={selected === type.key ? "default" : "outline"}
            onClick={() => setSelected(type.key)}
            className="px-8 py-6 text-lg rounded-xl shadow transition"
            style={{ minWidth: 180 }}
          >
            {type.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
