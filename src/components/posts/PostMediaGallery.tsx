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
      <div className="relative w-full overflow-hidden">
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
    <div className="relative w-full overflow-hidden group">
      <div ref={emblaRef}>
        <div className="flex">
          {attachments.map((media, index) => (
            <div key={index} className="relative flex-[0_0_100%]">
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

      {/* Counter */}
      <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-sm z-10 transition-all opacity-50 group-hover:opacity-100">
        {selectedIndex + 1} / {attachments.length}
      </div>
    </div>
  );
}

interface MediaPreviewProps {
  media: Media;
}

function MediaPreview({ media }: MediaPreviewProps) {
  return (
    <div className="relative w-full overflow-hidden">
      {media.type === "IMAGE" && (
        <>
          {/* Blurred scaled background Image */}
          <Image
            src={media.url}
            alt=""
            width={0}
            height={0}
            sizes="100vw"
            className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
            priority={false}
          />
          {/* Main image on top */}
          <div className="relative z-10 w-full">
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-auto object-contain"
              priority={true}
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
