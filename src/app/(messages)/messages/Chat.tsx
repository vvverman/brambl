"use client";

import ChatSidebar from "./ChatSidebar";
import ChatChannel from "./ChatChannel";

export default function Chat() {
  return (
    <div className="flex gap-5 flex-1">
      <div className="sticky top-5 hidden h-fit w-64 flex-none space-y-3 rounded-2xl bg-card p-5 shadow-sm md:block">
        <ChatSidebar />
      </div>
      <div className="flex-1 rounded-2xl bg-card shadow-sm overflow-hidden flex flex-col">
        <ChatChannel />
      </div>
    </div>
  );
}
