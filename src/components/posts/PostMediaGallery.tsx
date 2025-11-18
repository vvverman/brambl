"use client";

import { Media } from "@prisma/client";
import Image from "next/image";
import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PostMediaGalleryProps {
  attachments: Media[];
  className?: string;
}

/**
 * Галерея:
 * - фон из переменной темы (background), без скруглений и внешних отступов;
 * - изображение/видео занимает максимум доступного места по высоте (h-full) и ширине (w-full) контейнера;
 * - карусель для нескольких вложений без сложных измерений высоты.
 */
export default function PostMediaGallery({
  attachments,
  className = "",
}: PostMediaGalleryProps) {
  if (!attachments.length) return null;

  // Один медиа‑элемент — без Embla
  if (attachments.length === 1) {
    return (
      <div
        className={`relative w-full h-full bg-[hsl(var(--background))] ${className}`}
      >
        <MediaPreview media={attachments[0]} />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(
    () => emblaApi && emblaApi.scrollPrev(),
    [emblaApi],
  );
  const scrollNext = useCallback(
    () => emblaApi && emblaApi.scrollNext(),
    [emblaApi],
  );

  return (
    <div
      className={`relative w-full h-full bg-[hsl(var(--background))] group ${className}`}
    >
      <div className="h-full w-full overflow-hidden" ref={emblaRef}>
        <div className="flex h-full w-full">
          {attachments.map((media, index) => (
            <div
              key={index}
              className="relative h-full w-full flex-[0_0_100%]"
            >
              <MediaPreview media={media} />
            </div>
          ))}
        </div>
      </div>

      {/* Стрелки навигации */}
      <button
        type="button"
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black text-[hsl(var(--card-foreground))] rounded-full p-2 z-10 transition-all opacity-0 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        type="button"
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black text-[hsl(var(--card-foreground))] rounded-full p-2 z-10 transition-all opacity-0 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronRight className="size-6" />
      </button>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
}

/**
 * Один медиа‑элемент внутри слайда:
 * - без размытого фона,
 * - без скруглений,
 * - картинка/видео по центру, максимально большое, но с сохранением пропорций.
 */
function MediaPreview({ media }: MediaPreviewProps) {
  if (media.type === "IMAGE") {
    return (
      <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
        <Image
          src={media.url}
          alt="Attachment"
          fill
          sizes="100vw"
          className="object-contain"
          priority
        />
      </div>
    );
  }

  if (media.type === "VIDEO") {
    return (
      <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
        <video
          src={media.url}
          controls
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-[hsl(var(--muted))] text-destructive p-4">
      Unsupported media type
    </div>
  );
}
