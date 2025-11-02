"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Chat {
  id: string;
  name: string;
  lastMessage?: string;
}

export default function ChatSidebar() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  useEffect(() => {
    // TODO: Fetch chats from API
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg">Чаты</h3>
        <Button size="icon" variant="ghost">
          <Plus className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto">
        {chats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => setSelectedChat(chat.id)}
            className={`cursor-pointer rounded-lg p-3 ${
              selectedChat === chat.id
                ? "bg-blue-600"
                : "hover:bg-gray-800"
            }`}
          >
            <div className="font-semibold">{chat.name}</div>
            {chat.lastMessage && (
              <div className="text-sm text-gray-400 truncate">
                {chat.lastMessage}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
