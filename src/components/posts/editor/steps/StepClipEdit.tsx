"use client";

import { useEffect, useRef, useState } from "react";
import { Cropper, type CropperRef } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { ChevronLeft, Play, Pause, Volume2, VolumeX } from "lucide-react";
import { trimMomentVideo } from "@/lib/ffmpegMoment";

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image" | "video";
}

interface StepClipEditProps {
  attachments: FileWithPreview[];
  setAttachments: (files: FileWithPreview[]) => void;
  onPrev: () => void;
  onNext: () => void;
}

const MAX_DURATION_SEC = 180; // до 3 минут

async function canvasToCompressedFile(
  sourceCanvas: HTMLCanvasElement,
  filename: string,
  mimeType = "image/jpeg",
  quality = 0.85,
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

export default function StepClipEdit({
  attachments,
  setAttachments,
  onPrev,
  onNext,
}: StepClipEditProps) {
  const current = attachments[0] ?? null;

  const [cropperRef, setCropperRef] = useState<CropperRef | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (!current || current.type !== "video") return;

    const video = document.createElement("video");
    video.preload = "metadata";
    video.src = current.preview;

    const handleLoaded = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        setVideoDuration(null);
        return;
      }
      const total = video.duration;
      const maxForClip = Math.min(MAX_DURATION_SEC, total);
      const initialStart = 0;
      const initialEnd = maxForClip;

      setVideoDuration(total);
      setStartSec(initialStart);
      setEndSec(initialEnd);
      setIsPlaying(false);
      setIsMuted(true);
    };

    const handleError = () => {
      setVideoDuration(null);
    };

    video.addEventListener("loadedmetadata", handleLoaded);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoaded);
      video.removeEventListener("error", handleError);
      video.src = "";
    };
  }, [current]);

  if (!current) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Нет медиа для редактирования
        </p>
        <Button variant="outline" size="lg" onClick={onPrev}>
          <ChevronLeft className="mr-1 h-5 w-5" />
          Назад
        </Button>
      </div>
    );
  }

  async function handleSaveImageAndNext() {
    if (!cropperRef) return;

    const canvas = cropperRef.getCanvas();
    if (!canvas) return;

    setIsSaving(true);
    try {
      const filename = `${current.id || "image"}-clip-cover.jpg`;
      const { file, previewUrl } = await canvasToCompressedFile(
        canvas,
        filename,
      );

      const updated: FileWithPreview = {
        ...current,
        file,
        preview: previewUrl,
      };

      setAttachments([updated]);
      onNext();
    } catch (e) {
      console.error("Failed to process clip cover image:", e);
      alert("Не удалось обработать обложку клипа. Попробуйте ещё раз.");
    } finally {
      setIsSaving(false);
    }
  }

  function seekVideo(time: number) {
    const video = videoRef.current;
    if (video && Number.isFinite(time)) {
      try {
        video.currentTime = time;
        if (isPlaying) {
          void video.play();
        }
      } catch {
        // ignore
      }
    }
  }

  function handleRangeChange(nextStart: number, nextEnd: number) {
    if (videoDuration == null || videoDuration <= 0) return;

    let s = Math.max(0, Math.min(nextStart, videoDuration));
    let e = Math.max(0, Math.min(nextEnd, videoDuration));

    if (e <= s) {
      e = Math.min(videoDuration, s + 0.1);
    }

    if (e - s > MAX_DURATION_SEC) {
      e = s + MAX_DURATION_SEC;
      if (e > videoDuration) {
        const shift = e - videoDuration;
        s = Math.max(0, s - shift);
        e = videoDuration;
      }
    }

    setStartSec(s);
    setEndSec(e);
    seekVideo(s);
  }

  async function handleTrimVideoAndNext() {
    if (!current.file) {
      alert("Не найден файл видео");
      return;
    }

    if (videoDuration == null || videoDuration <= 0) {
      alert("Не удалось определить длительность видео");
      return;
    }

    const clipDuration = endSec - startSec;
    if (!Number.isFinite(clipDuration) || clipDuration <= 0.5) {
      alert("Выберите отрезок видео длиной больше 0.5 секунды");
      return;
    }

    const safeDuration = Math.min(MAX_DURATION_SEC, clipDuration);

    setIsSaving(true);
    try {
      const trimmed = await trimMomentVideo(current.file, startSec, safeDuration);
      const previewUrl = URL.createObjectURL(trimmed);

      const updated: FileWithPreview = {
        ...current,
        file: trimmed,
        preview: previewUrl,
      };

      setAttachments([updated]);
      onNext();
    } catch (e) {
      console.error("Failed to trim clip video:", e);
      alert("Не удалось обрезать видео. Попробуйте ещё раз.");
    } finally {
      setIsSaving(false);
    }
  }

  function togglePlayPause() {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      void video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // autoplay blocked
        });
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    const next = !isMuted;
    if (video) {
      video.muted = next;
    }
    setIsMuted(next);
  }

  if (current.type === "video") {
    const total = videoDuration ?? 0;
    const displayStart = startSec.toFixed(1);
    const displayEnd = endSec.toFixed(1);
    const displayLen = Math.max(0, endSec - startSec).toFixed(1);

    return (
      <div className="w-full">
        <h2 className="mb-2 text-2xl font-bold">Редактор клипа</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Потяни маркеры, чтобы выбрать начало и конец клипа (до 3 минут, вертикальный формат 9:16).
        </p>

        <Card className="flex w-fit items-center justify-center rounded-xl border border-border bg-[hsl(var(--card))] p-4">
          <div className="relative w-[260px] h-[460px] md:w-[320px] md:h-[568px] bg-black overflow-hidden rounded-lg">
            <video
              ref={videoRef}
              src={current.preview}
              className="absolute inset-0 h-full w-full object-cover"
              muted={isMuted}
              playsInline
              autoPlay
            />
            <div className="absolute right-2 top-2 flex gap-2">
              <button
                type="button"
                onClick={togglePlayPause}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg_black/60 text-white hover:bg-black/80"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </Card>

        <div className="mt-6 space-y-3">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Начало: {displayStart} c</span>
            <span>Конец: {displayEnd} c</span>
            <span>Длина: {displayLen} c (макс. 180)</span>
          </div>

          <Slider
            min={0}
            max={total || 0}
            step={0.1}
            value={[startSec, endSec]}
            onValueChange={(values) => {
              const [s, e] = values as [number, number];
              handleRangeChange(s, e);
            }}
            className="w-full"
          />
        </div>

        <div className="mt-6 flex justify-between">
          <Button variant="outline" size="lg" onClick={onPrev}>
            <ChevronLeft className="mr-1 h-5 w-5" />
            Назад
          </Button>
          <Button size="lg" onClick={handleTrimVideoAndNext} disabled={isSaving}>
            {isSaving ? "Сохраняем..." : "Сохранить и далее"}
          </Button>
        </div>
      </div>
    );
  }

  // Если когда-нибудь захотим делать клип из статичной обложки
  return (
    <div className="w-full">
      <h2 className="mb-2 text-2xl font-bold">Обложка клипа</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Откадрируйте изображение под формат 9:16.
      </p>
      <Card className="flex w-fit items-center justify-center rounded-xl border border-border bg-[hsl(var(--card))] p-4">
        <Cropper
          src={current.preview}
          onReady={setCropperRef}
          aspectRatio={9 / 16}
          className="h-[340px] w-[190px] md:h-[500px] md:w-[280px] rounded-lg"
          stencilProps={{
            aspectRatio: 9 / 16,
            handlers: true,
            lines: true,
          }}
        />
      </Card>
      <div className="mt-6 flex justify_between">
        <Button variant="outline" size="lg" onClick={onPrev}>
          <ChevronLeft className="mr-1 h-5 w-5" />
          Назад
        </Button>
        <Button size="lg" onClick={handleSaveImageAndNext} disabled={isSaving}>
          {isSaving ? "Сохраняем..." : "Сохранить и далее"}
        </Button>
      </div>
    </div>
  );
}
