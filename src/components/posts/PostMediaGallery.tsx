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

export default function PostMediaGallery({ attachments, className = "" }: PostMediaGalleryProps) {
  if (attachments.length === 0) return null;

  if (attachments.length === 1) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        <MediaPreview media={attachments[0]} isSingle />
      </div>
    );
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => emblaApi.off("select", onSelect);
  }, [emblaApi]);

  return (
    <div className={`relative w-full h-full overflow-hidden group ${className}`}>
      <div className="h-full" ref={emblaRef}>
        <div className="flex h-full">
          {attachments.map((media, index) => (
            <div
              key={index}
              className="relative min-w-0 flex-[0_0_100%] h-full"
            >
              <MediaPreview 
                media={media} 
                isSingle={false}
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
}

function MediaPreview({ media, isSingle = false }: MediaPreviewProps) {
  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
      {media.type === "IMAGE" && (
        <Image
          src={media.url}
          alt="Attachment"
          fill
          className="object-contain w-full h-full"
          priority={true}
        />
      )}
      {media.type === "VIDEO" && (
        <video
          src={media.url}
          controls
          className="object-contain w-full h-full"
        />
      )}
      {media.type !== "IMAGE" && media.type !== "VIDEO" && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-destructive p-4 z-10">
          Unsupported media type
        </div>
      )}
    </div>
  );
}
