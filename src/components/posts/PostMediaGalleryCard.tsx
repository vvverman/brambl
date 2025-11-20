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

  if (attachments.length === 1) {
    return (
      <div
        className={cn(
          "group/card relative w-full overflow-hidden rounded-2xl border border-border",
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
        "group/card relative w-full overflow-hidden rounded-2xl border border-border",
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
        className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white opacity-0 transition-all group-hover/card:opacity-100 hover:bg-black"
        disabled={!emblaApi}
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        type="button"
        onClick={scrollNext}
        className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white opacity-0 transition-all group-hover/card:opacity-100 hover:bg-black"
        disabled={!emblaApi}
      >
        <ChevronRight className="size-6" />
      </button>

      <div className="absolute right-3 top-3 z-10 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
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

  if (isSingle) {
    return (
      <div className="relative w-full overflow-hidden aspect-[3/4] md:aspect-[4/5]">
        {media.type === "IMAGE" && (
          <>
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 z-0 scale-125 opacity-60 blur-3xl object-cover"
              sizes="100vw"
              priority={false}
            />
            <Image
              src={media.url}
              alt="Attachment"
              fill
              sizes="100vw"
              className="relative z-10 object-cover"
              priority
            />
          </>
        )}
        {media.type === "VIDEO" && (
          <video
            src={media.url}
            controls
            className="absolute inset-0 h-full w-full object-cover"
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
      <div className="relative h-full w-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 z-0 scale-110 opacity-30 blur-2xl object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
              priority={false}
            />
            <div className="relative z-10 flex h-full w-full items-center justify-center">
              <Image
                src={media.url}
                alt="Attachment"
                width={0}
                height={0}
                sizes="(max-width: 768px) 100vw, 600px"
                className="h-full max-w-full w-auto object-contain"
                priority
              />
            </div>
          </>
        )}
        {media.type === "VIDEO" && (
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            <video
              src={media.url}
              controls
              className="h-full max-w-full w-auto object-contain"
            />
          </div>
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-200 p-4 text-destructive">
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
            className="absolute inset-0 z-0 scale-200 opacity-70 blur-3xl object-cover"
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
              className="h-auto w-full object-contain"
              priority
              onLoad={handleLoad}
            />
          </div>
        </>
      )}
      {media.type === "VIDEO" && (
        <div className="relative z-10 w-full">
          <video
            src={media.url}
            controls
            className="h-auto w-full object-contain"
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
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-200 p-4 text-destructive">
          Unsupported media type
        </div>
      )}
    </div>
  );
}
