"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Media } from "@prisma/client";

interface PostMediaGalleryProps {
  attachments: Media[];
}

export default function PostMediaGallery({ attachments }: PostMediaGalleryProps) {
  const [imageHeights, setImageHeights] = useState<number[]>([]);
  const [maxHeight, setMaxHeight] = useState(0);
  const [measured, setMeasured] = useState(false);

  if (attachments.length === 0) return null;

  if (attachments.length === 1) {
    return (
      <div className="relative w-full overflow-hidden">
        <MediaPreview media={attachments[0]} isSingle={true} />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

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

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  // Обновляем maxHeight и measured при изменении высот
  useEffect(() => {
    if (imageHeights.length === attachments.length && imageHeights.every(h => h > 0)) {
      const newMax = Math.max(...imageHeights);
      setMaxHeight(newMax);
      setMeasured(true);
    }
  }, [imageHeights, attachments.length]);

  const handleImageLoad = useCallback((index: number, height: number) => {
    setImageHeights(prev => {
      const newHeights = [...prev];
      if (!newHeights[index]) {
        newHeights[index] = height;
      }
      return newHeights;
    });
  }, []);

  return (
    <div className="relative w-full overflow-hidden group" style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}>
      <div ref={emblaRef}>
        <div className="flex" style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}>
          {attachments.map((media, index) => (
            <div
              key={index}
              className="relative flex-[0_0_100%]"
              style={{ height: measured && maxHeight > 0 ? `${maxHeight}px` : 'auto' }}
            >
              <MediaPreview
                media={media}
                isSingle={false}
                measured={measured}
                maxHeight={maxHeight}
                onImageLoad={(height) => handleImageLoad(index, height)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-50 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black rounded-full p-2 text-white z-10 transition-all opacity-50 group-hover:opacity-100"
        disabled={!emblaApi}
      >
        <ChevronRight className="size-6" />
      </button>

      {/* Counter */}
      <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-sm z-10 transition-all opacity-50 group-hover:opacity-100">
        {selectedIndex + 1} / {attachments.length}
      </div>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
  isSingle?: boolean;
  measured?: boolean;
  maxHeight?: number;
  onImageLoad?: (height: number) => void;
}

function MediaPreview({ media, isSingle = false, measured = false, maxHeight = 0, onImageLoad }: MediaPreviewProps) {
  const isMultiple = !isSingle;

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget as HTMLImageElement;
    if (onImageLoad) {
      onImageLoad(img.clientHeight);
    }
  };

  const showMeasured = isMultiple && measured && maxHeight > 0;

  if (showMeasured) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            {/* Blurred scaled background Image */}
            <Image
              src={media.url}
              alt=""
              width={0}
              height={0}
              sizes="100vw"
              className="absolute inset-0 w-full h-full object-cover z-0 scale-150 blur-2xl opacity-50"
              priority={false}
            />
            {/* Main image on top, aligned to top, no padding/margin */}
            <div className="relative z-10 w-full h-full flex items-start justify-center pt-0 pb-0 m-0">
              <Image
                src={media.url}
                alt="Attachment"
                width={0}
                height={0}
                sizes="100vw"
                className="w-auto h-auto max-w-full max-h-full object-contain mt-0 mb-0"
                priority={true}
              />
            </div>
          </>
        )}
        {media.type === "VIDEO" && (
          <div className="relative w-full h-full flex items-start justify-center z-10 pt-0 pb-0 m-0">
            <video
              src={media.url}
              controls
              className="w-auto h-auto max-w-full max-h-full object-contain mt-0 mb-0"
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

  // Initial render or single: measure height
  return (
    <div className="relative w-full overflow-hidden">
      {media.type === "IMAGE" && (
        <>
          {/* Blurred scaled background Image for single too */}
          <Image
            src={media.url}
            alt=""
            width={0}
            height={0}
            sizes="100vw"
            className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
            priority={false}
          />
          {/* Main image on top for measurement */}
          <div className="relative z-10 w-full">
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="100vw"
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
                onImageLoad(video.videoHeight * (video.videoWidth / video.clientWidth)); // Approximate height after scaling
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
