    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <div className="relative w-full h-[400px] md:h-[680px] rounded-lg overflow-hidden mt-2 group">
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
  if (isSingle) {
    return (
      <div className="relative w-full overflow-hidden">
        {media.type === "IMAGE" && (
          <>
            {/* Blurred background (fill container, visible on sides if scaled) */}
            <Image
              src={media.url}
              alt=""
              fill
              className="absolute inset-0 object-cover z-0 scale-200 blur-3xl opacity-70"
              sizes="100vw"
              priority={false}
            />
            {/* Main image: full width, auto height, max 680px scale down */}
            <Image
              src={media.url}
              alt="Attachment"
              width={0}
              height={0}
              sizes="100vw"
              className="relative z-10 w-full h-auto object-contain max-h-[400px] md:max-h-[680px]"
              priority={true}
            />
          </>
        )}
        {media.type === "VIDEO" && (
          <video
            src={media.url}
            controls
            className="relative w-full h-auto object-contain max-h-[400px] md:max-h-[680px]"
          />
        )}
        {media.type !== "IMAGE" && media.type !== "VIDEO" && (
          <div className="w-full h-48 flex items-center justify-center bg-gray-200 text-destructive">
            Unsupported media type
          </div>
        )}
      </div>
    );
  }

  // For multiple (carousel or fixed)
  return (
    <div className="relative w-full h-full overflow-hidden">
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
              className="object-contain max-w-full max-h-full"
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
