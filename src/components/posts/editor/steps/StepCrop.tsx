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
  setCroppedFiles: (files: File[]) => void;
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

function calculateMaxCropCoordinates(
  imageWidth: number,
  imageHeight: number,
  aspectRatio: number,
): Coordinates {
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

// Сжатие изображения после кропа: уменьшаем до maxSize и сохраняем как JPEG.
async function canvasToCompressedFile(
  sourceCanvas: HTMLCanvasElement,
  filename: string,
  mimeType = "image/jpeg",
  quality = 0.8,
  maxSize = 1440,
): Promise<{ file: File; previewUrl: string }> {
  let canvasToUse: HTMLCanvasElement = sourceCanvas;

  const { width: srcW, height: srcH } = sourceCanvas;
  const maxSide = Math.max(srcW, srcH);

  if (maxSide > maxSize) {
    const scale = maxSize / maxSide;
    const targetW = Math.round(srcW * scale);
    const targetH = Math.round(srcH * scale);

    const resizedCanvas = document.createElement("canvas");
    resizedCanvas.width = targetW;
    resizedCanvas.height = targetH;
    const ctx = resizedCanvas.getContext("2d");

    if (ctx) {
      ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
      canvasToUse = resizedCanvas;
    }
  }

  const blob: Blob = await new Promise((resolve, reject) => {
    canvasToUse.toBlob(
      (result) => {
        if (!result) {
          reject(new Error("Failed to create image blob"));
        } else {
          resolve(result);
        }
      },
      mimeType,
      quality,
    );
  });

  const file = new File([blob], filename, { type: mimeType });
  const previewUrl = URL.createObjectURL(blob);
  return { file, previewUrl };
}

export default function StepCrop({
  attachments,
  croppedPreviews,
  setCroppedPreviews,
  setCroppedFiles,
  onComplete,
  onNextStep,
  onPrev,
}: StepCropProps) {
  const [localAttachments, setLocalAttachments] =
    useState<FileWithPreview[]>(attachments);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(aspectRatios[2].value);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [imageSize, setImageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [localPreviews, setLocalPreviews] =
    useState<string[]>(croppedPreviews);
  const [localFiles, setLocalFiles] = useState<File[]>([]);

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
      const coords = calculateMaxCropCoordinates(
        img.naturalWidth,
        img.naturalHeight,
        aspectRatio,
      );
      if (cropperRef) {
        cropperRef.setCoordinates(coords);
      }
    };
  }, [selectedIndex, aspectRatio, localAttachments, cropperRef]);

  async function saveCropAndNext() {
    if (!cropperRef) return;

    const canvas = cropperRef.getCanvas();
    if (!canvas) return;

    const current = localAttachments[selectedIndex];
    const filename = `${current?.id || "image"}-cropped.jpg`;

    try {
      const { file, previewUrl } = await canvasToCompressedFile(
        canvas,
        filename,
      );

      const newPreviews = [...localPreviews];
      newPreviews[selectedIndex] = previewUrl;

      const newFiles = [...localFiles];
      newFiles[selectedIndex] = file;

      setLocalPreviews(newPreviews);
      setLocalFiles(newFiles);
      setCroppedPreviews(newPreviews);
      setCroppedFiles(newFiles);

      const allCropped =
        newPreviews.length === localAttachments.length &&
        newPreviews.every((p) => !!p);

      if (selectedIndex < localAttachments.length - 1) {
        setSelectedIndex(selectedIndex + 1);
      } else if (allCropped) {
        if (onComplete) onComplete();
        onNextStep();
      }
    } catch (e) {
      console.error("Failed to process cropped image:", e);
      alert("Не удалось обработать изображение. Попробуйте ещё раз.");
    }
  }

  function removeCurrent() {
    if (localAttachments.length === 0) return;

    const newAttachments = localAttachments.filter(
      (_, idx) => idx !== selectedIndex,
    );
    const newPreviews = localPreviews.filter(
      (_, idx) => idx !== selectedIndex,
    );
    const newFiles = localFiles.filter((_, idx) => idx !== selectedIndex);

    setLocalAttachments(newAttachments);
    setLocalPreviews(newPreviews);
    setLocalFiles(newFiles);
    setCroppedPreviews(newPreviews);
    setCroppedFiles(newFiles);

    if (selectedIndex >= newAttachments.length) {
      setSelectedIndex(Math.max(0, newAttachments.length - 1));
    }
  }

  if (localAttachments.length === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        Нет файлов для кроппинга
      </div>
    );
  }

  const current = localAttachments[selectedIndex];
  if (!imageSize) {
    return (
      <div className="text-sm text-muted-foreground">
        Загрузка изображения...
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="mb-2 text-2xl font-bold">Кроп картинок</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Выберите соотношение сторон и область для каждой картинки
      </p>

      <div className="mb-6 flex gap-2">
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

      <div className="relative mb-6 flex w-full items-center justify-center">
        <Button
          variant="destructive"
          size="icon"
          className="absolute right-4 top-4 z-20"
          onClick={removeCurrent}
          aria-label="Удалить фото"
        >
          <X className="h-5 w-5" />
        </Button>
        <Card className="flex w-fit items-center justify-center rounded-xl border border-border bg-[hsl(var(--card))] p-4">
          <Cropper
            src={localPreviews[selectedIndex] || current.preview}
            aspectRatio={aspectRatio}
            onReady={setCropperRef}
            className="h-[340px] w-[340px] rounded-lg md:h-[500px] md:w-[500px]"
            stencilProps={{ handlers: true, lines: true }}
          />
        </Card>
      </div>

      <div className="mb-6 flex flex-wrap justify-center gap-2">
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
          <ChevronLeft className="mr-1 h-5 w-5" /> Назад
        </Button>
        <Button onClick={saveCropAndNext} size="lg">
          {localPreviews.length === localAttachments.length
            ? "Далее"
            : "Сохранить и далее"}
        </Button>
      </div>
    </div>
  );
}
