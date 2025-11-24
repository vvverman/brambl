"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Cropper from "react-easy-crop";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ChevronLeft } from "lucide-react";

interface FileWithPreview {
  id: string;
  file: File | null;
  preview: string;
  type: "image" | "video";
}

export type CircleCrop = {
  x: number;     // позиция по X (из react-easy-crop crop.x)
  y: number;     // позиция по Y (из react-easy-crop crop.y)
  scale: number; // масштаб (из react-easy-crop zoom)
};

interface StepCircleCropProps {
  attachments: FileWithPreview[];
  circleCrop: CircleCrop | null;
  setCircleCrop: (value: CircleCrop) => void;
  onPrev: () => void;
  onNext: () => void;
}

const DEFAULT_CROP: CircleCrop = {
  x: 0,
  y: 0,
  scale: 1,
};

export default function StepCircleCrop({
  attachments,
  circleCrop,
  setCircleCrop,
  onPrev,
  onNext,
}: StepCircleCropProps) {
  const current = attachments[0] ?? null;

  if (!current || current.type !== "video") {
    return (
      <div className="w-full">
        <h2 className="mb-2 text-2xl font-bold">Круглый кроп</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Для круга требуется видеофайл. Вернитесь назад и выберите видео.
        </p>
        <div className="mt-6 flex justify-between">
          <Button variant="outline" size="lg" onClick={onPrev}>
            <ChevronLeft className="mr-1 h-5 w-5" />
            Назад
          </Button>
        </div>
      </div>
    );
  }

  // Локальное состояние кроппера: позиция и зум
  const [crop, setCrop] = useState<{ x: number; y: number }>({
    x: circleCrop?.x ?? DEFAULT_CROP.x,
    y: circleCrop?.y ?? DEFAULT_CROP.y,
  });

  const [zoom, setZoom] = useState<number>(
    circleCrop?.scale ?? DEFAULT_CROP.scale,
  );

  const handleScaleChange = (value: number[]) => {
    const nextZoom = value[0] ?? 1;
    setZoom(nextZoom);
  };

  const handleNext = () => {
    const payload: CircleCrop = {
      x: crop.x,
      y: crop.y,
      scale: zoom,
    };
    setCircleCrop(payload);
    onNext();
  };

  const containerStyle: CSSProperties = {
    position: "relative",
    width: 256,
    height: 256,
  };

  return (
    <div className="w-full">
      <h2 className="mb-2 text-2xl font-bold">Круглый кроп видео</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Потяни видео внутри круга мышкой (или пальцем), чтобы выбрать нужную область. Масштаб регулируется ползунком.
      </p>

      <Card className="flex w-fit items-center justify-center rounded-xl border border-border bg-[hsl(var(--card))] p-4">
        <div style={containerStyle}>
          <Cropper
            video={current.preview}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            // Делаем видео автоплейным и беззвучным, чтобы браузер дал autoplay [web:566][web:567]
            mediaProps={{
              autoPlay: true,
              muted: true,
              loop: true,
              playsInline: true,
            }}
          />
        </div>
      </Card>

      <div className="mt-6 space-y-5 max-w-md">
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Масштаб</span>
            <span>{zoom.toFixed(2)}×</span>
          </div>
          <Slider
            min={0.5}
            max={3}
            step={0.05}
            value={[zoom]}
            onValueChange={handleScaleChange}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" size="lg" onClick={onPrev}>
          <ChevronLeft className="mr-1 h-5 w-5" />
          Назад
        </Button>
        <Button size="lg" onClick={handleNext}>
          Далее
        </Button>
      </div>
    </div>
  );
}
