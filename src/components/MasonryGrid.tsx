"use client";

import Masonry from "react-masonry-css";
import { ReactNode } from "react";

interface MasonryGridProps {
  children: ReactNode;
}

export default function MasonryGrid({ children }: MasonryGridProps) {
  const breakpointColumns = {
    default: 5,  // Desktop: 5 колонок
    1536: 4,     // Large: 4 колонки
    1280: 3,     // Medium: 3 колонки
    1024: 2,     // Tablet: 2 колонки
    640: 1,      // Mobile: 1 колонка
  };

  return (
    <Masonry
      breakpointCols={breakpointColumns}
      className="flex w-full gap-4"
      columnClassName="space-y-4"
    >
      {children}
    </Masonry>
  );
}
