"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FollowingFeed from "./FollowingFeed";
import ForYouFeed from "./ForYouFeed";
import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [tab, setTab] = useState("for-you");

  return (
    <main className="w-full min-w-0">
      <div className="flex items-center space-x-6 w-full px-5 py-2">
        <Link href="/" className="font-bold text-xl flex-none hover:underline">
          Brambl
        </Link>
        <Tabs value={tab} onValueChange={setTab} className="flex-1">
          <TabsList>
            <TabsTrigger value="for-you" className="font-normal">For you</TabsTrigger>
            <TabsTrigger value="following" className="font-normal">Following</TabsTrigger>
            <TabsTrigger value="sports" className="font-normal">Sports</TabsTrigger>
            <TabsTrigger value="technology" className="font-normal">Technology</TabsTrigger>
            <TabsTrigger value="music" className="font-normal">Music</TabsTrigger>
            <TabsTrigger value="news" className="font-normal">News</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="w-full px-5">
        {tab === "for-you" && <ForYouFeed />}
        {tab === "following" && <FollowingFeed />}
        {tab === "sports" && <div>Sports posts placeholder</div>}
        {tab === "technology" && <div>Technology posts placeholder</div>}
        {tab === "music" && <div>Music posts placeholder</div>}
        {tab === "news" && <div>News posts placeholder</div>}
      </div>
    </main>
  );
}
