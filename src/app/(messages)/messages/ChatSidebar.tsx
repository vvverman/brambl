"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";

interface Chat {
  id: string;
  participants: Array<{
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  }>;
  messages: Array<{
    content: string;
    createdAt: string;
  }>;
}

interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export default function ChatSidebar({ onSelectChat }: { onSelectChat: (id: string) => void }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const res = await fetch("/api/messages/chats");
      if (res.ok) {
        const data = await res.json();
        setChats(data);
        if (data.length > 0 && !activeChat) {
          setActiveChat(data[0].id);
          onSelectChat(data[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelect = (chatId: string) => {
    setActiveChat(chatId);
    onSelectChat(chatId);
  };

  const handleCreateChat = async (userId: string) => {
    try {
      console.log("Creating chat with userId:", userId);
      const res = await fetch("/api/messages/create-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: userId }),
      });
      console.log("Response status:", res.status);
      if (res.ok) {
        const newChat = await res.json();
        console.log("New chat created:", newChat);
        setChats((prev) => {
        const filtered = prev.filter((chat) => chat.id !== newChat.id);
        return [newChat, ...filtered];
      });
        handleSelect(newChat.id);
        setSearchOpen(false);
        setSearchQuery("");
      } else {
        const error = await res.text();
        console.error("Failed to create chat:", res.status, error);
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    }
  };

  if (loading) {
    return <div className="text-gray-400">Загрузка чатов...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">Чаты</h3>
        <button onClick={() => setSearchOpen(!searchOpen)} className="p-2">
          {searchOpen ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {searchOpen && (
        <div className="space-y-2 p-3 border border-borderstroke rounded-lg">
          <input
            type="text"
            placeholder="Поиск..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black border border-borderstroke rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {searchResults.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-2 p-2 rounded">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={user.avatarUrl || "https://via.placeholder.com/32"}
                      alt={user.displayName}
                      className="w-8 h-8 rounded-full flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{user.displayName}</p>
                      <p className="text-xs text-gray-400 truncate">@{user.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCreateChat(user.id)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded flex-shrink-0"
                  >
                    Чат
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        {chats.length === 0 ? (
          <div className="text-gray-400 text-sm">Нет чатов</div>
        ) : (
          chats.map((chat) => {
            const otherUser = chat.participants[0];
            const lastMessage = chat.messages[0];
            return (
              <div
                key={chat.id}
                onClick={() => handleSelect(chat.id)}
                className={`p-3 rounded-lg cursor-pointer border ${
                  activeChat === chat.id ? "border-gray-600" : "border-transparent"
                }`}
              >
                <div className="flex gap-3">
                  <img
                    src={otherUser.avatarUrl || "https://via.placeholder.com/40"}
                    alt={otherUser.displayName}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{otherUser.displayName}</p>
                    <p className="text-sm text-gray-400 truncate">{lastMessage?.content || "Нет сообщений"}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
