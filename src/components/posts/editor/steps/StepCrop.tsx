"use client";

import { useState, useEffect } from "react";
import { Cropper, CropperRef, Coordinates } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";

interface StepCropProps {
  attachments: FileWithPreview[];
  croppedPreviews: string[];
  setCroppedPreviews: (previews: string[]) => void;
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

export default function StepCrop({ attachments, croppedPreviews, setCroppedPreviews }: StepCropProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(aspectRatios[2].value);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [imageSize, setImageSize] = useState<{width:number, height:number} | null>(null);

  useEffect(() => {
    const img = new Image();
    const current = attachments[selectedIndex];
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
  }, [selectedIndex, aspectRatio, attachments, cropperRef]);

  function saveCropAndNext() {
    if (cropperRef) {
      const canvas = cropperRef.getCanvas();
      if (canvas) {
        const dataUrl = canvas.toDataURL();
        const newPreviews = [...croppedPreviews];
        newPreviews[selectedIndex] = dataUrl;
        setCroppedPreviews(newPreviews);
        // Переход к следующему фото
        if (selectedIndex < attachments.length - 1) {
          setSelectedIndex(selectedIndex + 1);
        }
      }
    }
  }

  if (attachments.length === 0) return <div>Нет файлов для кроппинга</div>;
  const current = attachments[selectedIndex];
  if (!imageSize) return <div>Загрузка изображения...</div>;

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {aspectRatios.map(({ label, value }) => (
          <button
            key={label}
            className={`btn ${aspectRatio === value ? "btn-primary" : "btn-outline"}`}
            onClick={() => setAspectRatio(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        <Cropper
          src={croppedPreviews[selectedIndex] || current.preview}
          aspectRatio={aspectRatio}
          onReady={setCropperRef}
          className="w-full h-80 rounded-lg"
          stencilProps={{ handlers: true, lines: true }}
        />
      </div>
      <div className="flex gap-4 mt-4">
        {attachments.map((att, index) => (
          <button
            key={att.id}
            className={`btn ${index === selectedIndex ? "btn-primary" : "btn-outline"}`}
            onClick={() => setSelectedIndex(index)}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <button onClick={saveCropAndNext} className="btn btn-success mt-4">
        Сохранить и далее
      </button>
    </div>
  );
}
