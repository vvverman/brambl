"use client";

import { useState, useEffect } from "react";
import { Cropper, CropperRef, Coordinates } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, ChevronLeft } from "lucide-react";

interface StepCropProps {
  attachments: FileWithPreview[];
  croppedPreviews: string[];
  setCroppedPreviews: (previews: string[]) => void;
  onComplete?: () => void;
  onNextStep: () => void;
  onPrev: () => void;
}

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image";
}

const aspectRatios = [
  { label: "9:16", value: 9 / 16 },
  { label: "3:4", value: 3 / 4 },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
];

function calculateMaxCropCoordinates(imageWidth: number, imageHeight: number, aspectRatio: number): Coordinates {
  let cropWidth = imageWidth;
  let cropHeight = cropWidth / aspectRatio;
  if (cropHeight > imageHeight) {
    cropHeight = imageHeight;
    cropWidth = cropHeight * aspectRatio;
  }
  const left = (imageWidth - cropWidth) / 2;
  const top = (imageHeight - cropHeight) / 2;
  return { left, top, width: cropWidth, height: cropHeight };
}

export default function StepCrop({
  attachments,
  croppedPreviews,
  setCroppedPreviews,
  onComplete,
  onNextStep,
  onPrev,
}: StepCropProps) {
  const [localAttachments, setLocalAttachments] = useState<FileWithPreview[]>(attachments);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(aspectRatios[2].value);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [localPreviews, setLocalPreviews] = useState<string[]>(croppedPreviews);

  useEffect(() => {
    const img = new Image();
    const current = localAttachments[selectedIndex];
    if (!current) {
      setImageSize(null);
      return;
    }
    img.src = current.preview;
    img.onload = () => {
      setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
      const coords = calculateMaxCropCoordinates(img.naturalWidth, img.naturalHeight, aspectRatio);
      if (cropperRef) {
        cropperRef.setCoordinates(coords);
      }
    };
  }, [selectedIndex, aspectRatio, localAttachments, cropperRef]);

  function saveCropAndNext() {
    if (cropperRef) {
      const canvas = cropperRef.getCanvas();
      if (canvas) {
        const dataUrl = canvas.toDataURL();
        const newPreviews = [...localPreviews];
        newPreviews[selectedIndex] = dataUrl;
        setLocalPreviews(newPreviews);
        setCroppedPreviews(newPreviews);

        const allCropped = newPreviews.length === localAttachments.length && newPreviews.every((p) => !!p);
        if (selectedIndex < localAttachments.length - 1) {
          setSelectedIndex(selectedIndex + 1);
        } else if (allCropped) {
          if (onComplete) onComplete();
          onNextStep();
        }
      }
    }
  }

  function removeCurrent() {
    if (localAttachments.length === 0) return;
    const newAttachments = localAttachments.filter((_, idx) => idx !== selectedIndex);
    const newPreviews = localPreviews.filter((_, idx) => idx !== selectedIndex);
    setLocalAttachments(newAttachments);
    setLocalPreviews(newPreviews);
    setCroppedPreviews(newPreviews);
    if (selectedIndex >= newAttachments.length) {
      setSelectedIndex(Math.max(0, newAttachments.length - 1));
    }
  }

  if (localAttachments.length === 0) {
    return <div className="text-sm text-muted-foreground">Нет файлов для кроппинга</div>;
  }

  const current = localAttachments[selectedIndex];
  if (!imageSize) {
    return <div className="text-sm text-muted-foreground">Загрузка изображения...</div>;
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-2">Кроп картинок</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Выберите соотношение сторон и область для каждой картинки
      </p>

      <div className="flex gap-2 mb-6">
        {aspectRatios.map(({ label, value }) => (
          <Button
            key={label}
            variant={aspectRatio === value ? "default" : "outline"}
            onClick={() => setAspectRatio(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="relative flex w-full justify-center items-center mb-6">
        <Button
          variant="destructive"
          size="icon"
          className="absolute right-4 top-4 z-20"
          onClick={removeCurrent}
          aria-label="Удалить фото"
        >
          <X className="w-5 h-5" />
        </Button>
        <Card className="flex justify-center items-center p-4 rounded-xl w-fit bg-[hsl(var(--card))] border border-border">
          <Cropper
            src={localPreviews[selectedIndex] || current.preview}
            aspectRatio={aspectRatio}
            onReady={setCropperRef}
            className="w-[340px] h-[340px] md:w-[500px] md:h-[500px] rounded-lg"
            stencilProps={{ handlers: true, lines: true }}
          />
        </Card>
      </div>

      <div className="flex gap-2 mb-6 justify-center flex-wrap">
        {localAttachments.map((att, index) => (
          <Button
            key={att.id}
            variant={index === selectedIndex ? "default" : "outline"}
            onClick={() => setSelectedIndex(index)}
            size="icon"
          >
            {index + 1}
          </Button>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" size="lg" onClick={onPrev}>
          <ChevronLeft className="w-5 h-5 mr-1" /> Назад
        </Button>
        <Button onClick={saveCropAndNext} size="lg">
          {localPreviews.length === localAttachments.length ? "Далее" : "Сохранить и далее"}
        </Button>
      </div>
    </div>
  );
}
