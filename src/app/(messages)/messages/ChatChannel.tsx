"use client";

import { useSocket } from "@/lib/useSocket";
import { useState } from "react";
import { Send } from "lucide-react";

export default function ChatChannel() {
  const socket = useSocket();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim() || !socket) return;

    const msg = {
      id: Date.now(),
      text: input,
      timestamp: new Date(),
      sender: "current-user",
    };

    setMessages([...messages, msg]);
    socket.emit("send_message", { chatId: "1", message: msg });
    setInput("");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className="flex justify-end">
            <div className="bg-blue-600 text-white rounded-lg px-4 py-2 max-w-xs">
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-700 p-4 flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSend()}
          placeholder="Начни сообщение..."
          className="flex-1 bg-gray-900 text-white rounded-lg px-4 py-2 border border-gray-700 focus:outline-none"
        />
        <button
          onClick={handleSend}
          className="bg-green-500 hover:bg-green-600 text-white rounded-full p-2"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
