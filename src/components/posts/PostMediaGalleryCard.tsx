"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type React from "react";
import { Media } from "@prisma/client";

interface PostMediaGalleryProps {
  attachments: Media[];
  className?: string;
}

export default function PostMediaGalleryCard({
  attachments,
  className = "",
}: PostMediaGalleryProps) {
  const [maxAllowed, setMaxAllowed] = useState(680);
  if (attachments.length === 0) return null;

  // Одиночное вложение — отдельная ветка
  if (attachments.length === 1) {
    return (
      <div
        className={cn(
          "relative w-full rounded-2xl overflow-hidden border border-border group/card",
          className,
        )}
      >
        <PostCardMediaPreview media={attachments[0]} isSingle />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageHeights, setImageHeights] = useState<number[]>([]);
  const [maxHeight, setMaxHeight] = useState(0);
  const [measured, setMeasured] = useState(false);

  useEffect(() => {
    const updateMax = () => {
      setMaxAllowed(window.innerWidth >= 768 ? 680 : 400);
    };
    updateMax();
    window.addEventListener("resize", updateMax);
    return () => window.removeEventListener("resize", updateMax);
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    onSelect();
    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (
      imageHeights.length === attachments.length &&
      imageHeights.every((h) => h > 0)
    ) {
      const newMax = Math.max(...imageHeights);
      const effectiveHeight = Math.min(newMax, maxAllowed);
      setMaxHeight(effectiveHeight);
      setMeasured(true);
    }
  }, [imageHeights, attachments.length, maxAllowed]);

  const handleImageLoad = useCallback((index: number, height: number) => {
    setImageHeights((prev) => {
      const newHeights = [...prev];
      if (!newHeights[index]) {
        newHeights[index] = height;
      }
      return newHeights;
    });
  }, []);

  const scrollPrev = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (emblaApi) emblaApi.scrollPrev();
    },
    [emblaApi],
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (emblaApi) emblaApi.scrollNext();
    },
    [emblaApi],
  );

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl overflow-hidden border border-border group/card",
        className,
      )}
      style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : "auto" }}
    >
      <div className="h-full" ref={emblaRef}>
        <div
          className="flex"
          style={{
            height: measured && maxHeight > 0 ? `${maxHeight}px` : "auto",
          }}
        >
          {attachments.map((media, index) => (
            <div
              key={index}
              className="relative min-w-0 flex-[0_0_100%]"
              style={{
                height: measured && maxHeight > 0 ? `${maxHeight}px` : "auto",
              }}
            >
              <PostCardMediaPreview
                media={media}
                measured={measured}
                maxHeight={maxHeight}
                onImageLoad={(height) => handleImageLoad(index, height)}
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-0 group-hover/card:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        type="button"
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-0 group-hover/card:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronRight className="size-6" />
      </button>

      <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-sm z-10 transition-all opacity-0 group-hover/card:opacity-100">
        {selectedIndex + 1} / {attachments.length}
      </div>
    </div>
  );
}

interface PostCardMediaPreviewProps {
  media: Media;
  isSingle?: boolean;
  measured?: boolean;
  maxHeight?: number;
  onImageLoad?: (height: number) => void;
}

function PostCardMediaPreview({
  media,
  isSingle = false,
  measured = false,
  maxHeight = 0,
  onImageLoad,
}: PostCardMediaPreviewProps) {
  const isMultiple = !isSingle;

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget as HTMLImageElement;
    if (onImageLoad) {
      onImageLoad(img.clientHeight);
    }
  };

  const showMeasured = isMultiple && measured && maxHeight > 0;

  // Одиночная картинка: full-bleed без внутренних полей
  if (isSingle) {
    return (
      <div className="relative w-full overflow-hidden aspect-[3/4] md:aspect-[4/5]">
        {media.type === "IMAGE" && (
          <>
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 object-cover z-0 scale-125 blur-3xl opacity-60"
              sizes="100vw"
              priority={false}
            />
            <Image
              src={media.url}
              alt="Attachment"
              fill
              sizes="100vw"
              className="relative z-10 object-cover"
              priority={true}
            />
          </>
        )}
        {media.type === "VIDEO" && (
          <video
            src={media.url}
            controls
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive">
            Unsupported media type
          </div>
        )}
      </div>
    );
  }

  if (showMeasured) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 object-cover z-0 scale-110 blur-2xl opacity-30"
              sizes="(max-width: 768px) 100vw, 600px"
              priority={false}
            />
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Image
                src={media.url}
                alt="Attachment"
                width={0}
                height={0}
                sizes="(max-width: 768px) 100vw, 600px"
                className="w-auto h-full max-w-full object-contain"
                priority={true}
              />
            </div>
          </>
        )}
        {media.type === "VIDEO" && (
          <div className="relative w-full h-full flex items-center justify-center z-10">
            <video
              src={media.url}
              controls
              className="w-auto h-full max-w-full object-contain"
            />
          </div>
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive p-4 z-10">
            Unsupported media type
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden">
      {media.type === "IMAGE" && (
        <>
          <Image
            src={media.url}
            alt=""
            fill
            className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
            sizes="(max-width: 768px) 100vw, 600px"
            priority={false}
          />
          <div className="relative z-10 w-full">
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="(max-width: 768px) 100vw, 600px"
              className="w-full h-auto object-contain"
              priority={true}
              onLoad={handleLoad}
            />
          </div>
        </>
      )}
      {media.type === "VIDEO" && (
        <div className="relative w-full z-10">
          <video
            src={media.url}
            controls
            className="w-full h-auto object-contain"
            onLoadedMetadata={(e) => {
              const video = e.currentTarget as HTMLVideoElement;
              if (onImageLoad) {
                onImageLoad(
                  video.videoHeight * (video.videoWidth / video.clientWidth),
                );
              }
            }}
          />
        </div>
      )}
      {media.type !== "IMAGE" && media.type !== "VIDEO" && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive p-4 z-10">
          Unsupported media type
        </div>
      )}
    </div>
  );
}
