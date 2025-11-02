"use client";

import { useState } from "react";

const MOCK_CHATS = [
  { id: 1, name: "Vyacheslav Verman", avatar: "👤", lastMessage: "Hey!" },
  { id: 2, name: "John Doe", avatar: "👤", lastMessage: "How are you?" },
  { id: 3, name: "Jane Smith", avatar: "👤", lastMessage: "See you later" },
];

export default function ChatSidebar() {
  const [activeChat, setActiveChat] = useState(1);

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-bold mb-4">Чаты</h3>
      {MOCK_CHATS.map((chat) => (
        <div
          key={chat.id}
          onClick={() => setActiveChat(chat.id)}
          className={`p-3 rounded-lg cursor-pointer transition ${
            activeChat === chat.id
              ? "bg-blue-600"
              : "hover:bg-gray-800 bg-gray-900"
          }`}
        >
          <div className="flex gap-3 items-center">
            <div className="text-2xl">{chat.avatar}</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{chat.name}</p>
              <p className="text-sm text-gray-400 truncate">{chat.lastMessage}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
