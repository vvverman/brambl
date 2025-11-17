"use client";

import { Button } from "@/components/ui/button";

interface StepTypeSelectProps {
  selected: "text" | "photo" | "video";
  setSelected: (value: "text" | "photo" | "video") => void;
}

const TYPES = [
  { key: "text", label: "Только текст" },
  { key: "photo", label: "Фото и картинки" },
  { key: "video", label: "Видео" },
] as const;

export default function StepTypeSelect({ selected, setSelected }: StepTypeSelectProps) {
  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <h2 className="text-2xl font-bold mb-4">Выберите тип поста</h2>
      <div className="flex flex-col gap-6">
        {TYPES.map(type => (
          <Button
            key={type.key}
            variant={selected === type.key ? 'default' : 'outline'}
            onClick={() => setSelected(type.key as "text" | "photo" | "video")}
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
