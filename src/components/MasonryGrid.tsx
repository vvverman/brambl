"use client";

import Masonry from "react-masonry-css";
import { ReactNode } from "react";

interface MasonryGridProps {
  children: ReactNode;
}

export default function MasonryGrid({ children }: MasonryGridProps) {
  const breakpointColumns = {
    default: 6,  // Desktop: 6 колонок
    1536: 5,     // Large: 5 колонок
    1280: 4,     // Medium: 4 колонки
    1024: 3,     // Tablet: 3 колонки
    640: 1,      // Mobile: 1 колонка
  };

  return (
    <Masonry
      breakpointCols={breakpointColumns}
      className="flex w-full gap-4"
      columnClassName="space-y-2"
    >
      {children}
    </Masonry>
  );
}
