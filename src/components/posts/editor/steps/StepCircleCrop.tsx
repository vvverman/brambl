"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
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
  x: number;     // смещение по X в процентах (translateX)
  y: number;     // смещение по Y в процентах (translateY)
  scale: number; // масштаб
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

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const cropStartRef = useRef<CircleCrop | null>(null);

  useEffect(() => {
    if (!circleCrop) {
      setCircleCrop(DEFAULT_CROP);
    }
  }, [circleCrop, setCircleCrop]);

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

  const crop = circleCrop ?? DEFAULT_CROP;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!wrapperRef.current) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    cropStartRef.current = crop;
    wrapperRef.current.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !wrapperRef.current || !dragStartRef.current || !cropStartRef.current) {
      return;
    }

    const rect = wrapperRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dxPx = e.clientX - dragStartRef.current.x;
    const dyPx = e.clientY - dragStartRef.current.y;

    const dxPercent = (dxPx / rect.width) * 100;
    const dyPercent = (dyPx / rect.height) * 100;

    const next: CircleCrop = {
      x: cropStartRef.current.x + dxPercent,
      y: cropStartRef.current.y + dyPercent,
      scale: cropStartRef.current.scale,
    };

    setCircleCrop(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!wrapperRef.current) return;
    setIsDragging(false);
    dragStartRef.current = null;
    cropStartRef.current = null;
    try {
      wrapperRef.current.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleScaleChange = (value: number[]) => {
    const scale = value[0] ?? 1;
    setCircleCrop({ ...crop, scale });
  };

  const videoStyle: CSSProperties = {
    transform: `translate(${crop.x}%, ${crop.y}%) scale(${crop.scale})`,
    transformOrigin: "center center",
  };

  const cursorClass = isDragging ? "cursor-grabbing" : "cursor-grab";

  return (
    <div className="w-full">
      <h2 className="mb-2 text-2xl font-bold">Круглый кроп видео</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Потяни видео внутри круга мышкой, чтобы выбрать нужную область. Масштаб регулируется ползунком.
      </p>

      <Card className="flex w-fit items-center justify-center rounded-xl border border-border bg-[hsl(var(--card))] p-4">
        <div
          ref={wrapperRef}
          className={`relative h-64 w-64 overflow-hidden rounded-full bg-black ${cursorClass} touch-none`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <video
            src={current.preview}
            className="h-full w-full object-cover select-none"
            style={videoStyle}
            autoPlay
            loop
            muted
            playsInline
          />
        </div>
      </Card>

      <div className="mt-6 space-y-5 max-w-md">
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Масштаб</span>
            <span>{crop.scale.toFixed(2)}×</span>
          </div>
          <Slider
            min={0.5}
            max={2.5}
            step={0.05}
            value={[crop.scale]}
            onValueChange={handleScaleChange}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" size="lg" onClick={onPrev}>
          <ChevronLeft className="mr-1 h-5 w-5" />
          Назад
        </Button>
        <Button size="lg" onClick={onNext}>
          Далее
        </Button>
      </div>
    </div>
  );
}
