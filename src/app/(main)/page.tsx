"use client";

import ForYouFeed from "./ForYouFeed";
import FollowingFeed from "./FollowingFeed";
import { useState } from "react";

export default function Home() {
  const [tab] = useState<"for-you" | "following">("for-you");

  return (
    <main className="w-full min-w-0 px-5">
      {tab === "for-you" && <ForYouFeed />}
      {tab === "following" && <FollowingFeed />}
    </main>
  );
}
