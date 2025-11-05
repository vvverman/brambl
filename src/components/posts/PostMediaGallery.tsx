"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Media } from "@prisma/client";

interface PostMediaGalleryProps {
  attachments: Media[];
}

export default function PostMediaGallery({ attachments }: PostMediaGalleryProps) {
  if (attachments.length === 0) return null;

  if (attachments.length === 1) {
    return (
      <div className="relative w-full h-full object-contain">
        <MediaPreview media={attachments[0]} />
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

  return (
    <div className="relative w-full h-full overflow-hidden group">
      <div className="h-full" ref={emblaRef}>
        <div className="flex h-full">
          {attachments.map((media, index) => (
            <div key={index} className="relative min-w-0 flex-[0_0_100%] h-full">
              <MediaPreview media={media} />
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

      {/* Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {attachments.map((_, index) => (
          <button
            key={index}
            onClick={() => emblaApi && emblaApi.scrollTo(index)}
            className={cn(
              "w-2 h-2 rounded-full transition-colors",
              index === selectedIndex ? "bg-white" : "bg-white/50 hover:bg-white"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
}

function MediaPreview({ media }: MediaPreviewProps) {
  return (
    <div className="relative w-full h-full overflow-hidden group">
      {media.type === "IMAGE" && (
        <>
          {/* Blurred scaled background Image */}
          <Image
            src={media.url}
            alt=""
            fill
            className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
            sizes="(max-width: 768px) 100vw, 600px"
            priority={false}
          />
          {/* Main image on top */}
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            <Image
              src={media.url}
              alt="Attachment"
              fill
              className="object-contain w-full h-full max-w-full max-h-full"
              sizes="(max-width: 768px) 100vw, 600px"
              priority={true}
            />
          </div>
        </>
      )}
      {media.type === "VIDEO" && (
        <div className="relative w-full h-full z-10 flex items-center justify-center">
          <video
            src={media.url}
            controls
            className="w-full h-full object-contain max-w-full max-h-full"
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
