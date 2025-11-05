"use client";

import { useState } from "react";
import ChatSidebar from "./ChatSidebar";
import ChatChannel from "./ChatChannel";

export default function Chat() {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  return (
    <div className="flex gap-5 flex-1 pl-5 pr-0 h-full">
      <div className="sticky top-5 hidden h-fit w-64 flex-none space-y-3 rounded-2xl bg-transparent p-5 shadow-sm md:block">
        <ChatSidebar onSelectChat={setSelectedChatId} />
      </div>
      <div className="flex-1 rounded-2xl bg-transparent shadow-sm overflow-hidden flex flex-col min-w-0">
        <ChatChannel chatId={selectedChatId} />
      </div>
    </div>
  );
}
