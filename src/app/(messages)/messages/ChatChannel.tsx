"use client";

import { useEffect, useState, useRef } from "react";
import { Send, Phone, MoreVertical } from "lucide-react";

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
}

export default function ChatChannel({ chatId }: { chatId: string | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadUserInfo();
  }, []);

  useEffect(() => {
    if (chatId) {
      setLoading(true);
      loadMessages();
      
      // Polling каждые 2 сек
      pollIntervalRef.current = setInterval(() => {
        loadMessages();
      }, 2000);
    } else {
      setMessages([]);
      setLoading(false);
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadUserInfo = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const user = await res.json();
        setCurrentUserId(user.id);
      }
    } catch (error) {
      console.error("Failed to load user:", error);
    }
  };

  const loadMessages = async () => {
    if (!chatId) return;
    try {
      const res = await fetch(`/api/messages/by-chat?chatId=${chatId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUserId || !chatId) return;

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: chatId,
          content: newMessage,
        }),
      });

      if (res.ok) {
        const message = await res.json();
        setMessages((prev) => [...prev, message]);
        setNewMessage("");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  if (!chatId) {
    return (
      <div className="flex items-center justify-center flex-1">
        <p className="text-gray-400">Выберите чат</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1">
        <p className="text-gray-400">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-borderstroke px-6 py-4 flex items-center justify-between">
        <div>
          <p className="font-semibold">Чат</p>
          <p className="text-sm text-gray-400">Активен</p>
        </div>
        <div className="flex gap-2">
          <button className="p-2">
            <Phone size={20} />
          </button>
          <button className="p-2">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400">Начните разговор</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.senderId === currentUserId ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.senderId === currentUserId
                    ? "bg-blue-600 text-white"
                    : "text-gray-100"
                }`}
              >
                <p>{msg.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-borderstroke p-4">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Напишите сообщение..."
            className="flex-1 bg-black text-white rounded-lg px-4 py-3 border border-borderstroke focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-3 bg-blue-600 disabled:opacity-50 rounded-lg"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
