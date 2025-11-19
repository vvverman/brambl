"use client";

import Masonry from "react-masonry-css";
import { ReactNode } from "react";

interface UserMasonryGridProps {
  children: ReactNode;
}

/** Masonry‑сетка только для страницы юзера: 5 колонок на десктопе */
export default function UserMasonryGrid({ children }: UserMasonryGridProps) {
  const breakpointColumns = {
    default: 5,  // Desktop: 5 колонок
    1536: 4,
    1280: 3,
    1024: 2,
    640: 1,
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
