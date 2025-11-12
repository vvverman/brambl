import "react-advanced-cropper/dist/style.css";
import { useState } from "react";
import { Cropper, type CropperRef } from "react-advanced-cropper";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface CropImageDialogProps {
  src: string;
  cropAspectRatio: number;
  onCropped: (blob: Blob | null) => void;
  onClose: () => void;
}

export default function CropImageDialog({
  src,
  cropAspectRatio,
  onCropped,
  onClose,
}: CropImageDialogProps) {
  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);

  function crop() {
    if (!cropperRef) return;
    const canvas = cropperRef.getCanvas();
    if (!canvas) return;
    canvas.toBlob((blob) => onCropped(blob), "image/webp");
    onClose();
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crop image</DialogTitle>
        </DialogHeader>

        <Cropper
          src={src}
          aspectRatio={cropAspectRatio}
          onReady={setCropperRef}
          className="w-full h-80"
          stencilProps={{ handlers: true, lines: true }}
        />

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={crop}>Crop</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
