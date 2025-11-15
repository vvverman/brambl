"use client";

import { useState, useEffect } from "react";
import { Cropper, CropperRef } from "react-advanced-cropper";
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
}

const aspectRatios = [
  { label: "9:16", value: 9 / 16 },
  { label: "3:4", value: 3 / 4 },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
];

export default function StepCrop({ attachments, croppedPreviews, setCroppedPreviews }: StepCropProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(aspectRatios[0].value);
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);

  useEffect(() => {
    if (!attachments.length) {
      setSelectedIndex(0);
    } else if (selectedIndex >= attachments.length) {
      setSelectedIndex(attachments.length - 1);
    }
  }, [attachments, selectedIndex]);

  function saveCrop() {
    if (cropperRef) {
      const canvas = cropperRef.getCanvas();
      if (canvas) {
        const dataUrl = canvas.toDataURL();
        const newPreviews = [...croppedPreviews];
        newPreviews[selectedIndex] = dataUrl;
        setCroppedPreviews(newPreviews);
      }
    }
  }

  if (attachments.length === 0) {
    return <div>Нет файлов для кроппинга</div>;
  }

  const current = attachments[selectedIndex];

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
      <button onClick={saveCrop} className="btn btn-success mt-4">
        Сохранить кроп
      </button>
    </div>
  );
}
