"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Media } from "@prisma/client";

interface PostMediaGalleryProps {
  attachments: Media[];
  className?: string;
}

function SingleMediaView({ media, className }: { media: Media; className: string }) {
  return (
    <div className={`relative w-full rounded-lg overflow-hidden mt-2 ${className}`}>
      <MediaPreview media={media} isSingle />
    </div>
  );
}

function MultiMediaView({ attachments, className }: { attachments: Media[]; className: string }) {
  const [maxAllowed, setMaxAllowed] = useState(680);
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

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedIndex());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const handleImageLoad = (index: number, height: number) => {
    setImageHeights((prev) => {
      const updated = [...prev];
      updated[index] = Math.min(height, maxAllowed);
      return updated;
    });
  };

  useEffect(() => {
    if (imageHeights.length === attachments.length && imageHeights.length > 0) {
      const max = Math.max(...imageHeights);
      setMaxHeight(max);
      setMeasured(true);
    }
  }, [imageHeights, attachments.length]);

  return (
    <div className={`relative w-full rounded-lg overflow-hidden mt-2 ${className}`}>
      <div className="embla" ref={emblaRef}>
        <div className="embla__container flex">
          {attachments.map((media, index) => (
            <div key={media.id} className="embla__slide flex-[0_0_100%]">
              <MediaPreview
                media={media}
                onImageLoad={(height) => handleImageLoad(index, height)}
                maxHeight={measured ? maxHeight : undefined}
              />
            </div>
          ))}
        </div>
      </div>
      <button
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-1 rounded-full z-10"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-1 rounded-full z-10"
      >
        <ChevronRight size={24} />
      </button>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
        {attachments.map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-all",
              index === selectedIndex ? "bg-white w-4" : "bg-white/50",
            )}
          />
        ))}
      </div>
    </div>
  );
}

export default function PostMediaGallery({ attachments, className = "" }: PostMediaGalleryProps) {
  if (attachments.length === 0) return null;
  if (attachments.length === 1) return <SingleMediaView media={attachments[0]} className={className} />;
  return <MultiMediaView attachments={attachments} className={className} />;
}

interface MediaPreviewProps {
  media: Media;
  isSingle?: boolean;
  onImageLoad?: (height: number) => void;
  maxHeight?: number;
}

function MediaPreview({ media, isSingle = false, onImageLoad, maxHeight }: MediaPreviewProps) {
  const [height, setHeight] = useState(0);

  return (
    <div className="w-full relative bg-gray-900 flex items-center justify-center overflow-hidden">
      {media.type === "image" ? (
        <Image
          src={media.url}
          alt="Media"
          width={800}
          height={600}
          className="w-full h-auto object-cover"
          onLoad={(result) => {
            const { naturalHeight, naturalWidth } = result.currentTarget as HTMLImageElement;
            const calculatedHeight = (naturalHeight / naturalWidth) * 680;
            setHeight(calculatedHeight);
            onImageLoad?.(calculatedHeight);
          }}
        />
      ) : (
        <video className="w-full h-auto object-cover" controls>
          <source src={media.url} />
        </video>
      )}
    </div>
  );
}
