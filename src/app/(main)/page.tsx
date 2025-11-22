"use client";

import { useState } from "react";
import ForYouFeed from "./ForYouFeed";
import FollowingFeed from "./FollowingFeed";
import MomentsBar from "@/components/MomentsBar";

export default function Home() {
  const [tab] = useState<"for-you" | "following">("for-you");

  return (
    <main className="w-full min-w-0 px-5">
      {/* Полоса Моментов под верхним меню и над постами */}
      <section className="mb-4">
        <MomentsBar />
      </section>

      {/* Лента постов */}
      {tab === "for-you" && <ForYouFeed />}
      {tab === "following" && <FollowingFeed />}
    </main>
  );
}
