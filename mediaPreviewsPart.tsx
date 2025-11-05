  if (attachments.length === 0) return null;

  if (attachments.length === 1) {
    return (
      <div className="relative w-full rounded-lg overflow-hidden mt-2">
        <MediaPreview media={attachments[0]} isSingle />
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

