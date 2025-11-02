"use client";

import { useSession } from "@/app/(main)/SessionProvider";

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

interface Props {
  messages: Message[];
}

export default function ChatMessages({ messages }: Props) {
  const { user } = useSession();

  return (
    <div className="flex flex-col flex-1 overflow-y-auto p-4">
      <div className="space-y-4">
        {messages.map((msg) => {
          const isOwnMessage = msg.senderId === user?.id;

          return (
            <div
              key={msg.id}
              className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
            >
              <div
                className="p-3 rounded-lg max-w-xs break-words"
                style={{
                  backgroundColor: isOwnMessage ? "#2107BE" : "var(--muted)",
                  color: isOwnMessage ? "white" : "inherit",
                }}
              >
                {!isOwnMessage && (
                  <div className="font-semibold text-sm mb-1">
                    {msg.sender.displayName || msg.sender.username}
                  </div>
                )}
                <div className="text-sm">{msg.content}</div>
                <div
                  className="text-xs mt-1"
                  style={{
                    color: isOwnMessage ? "rgba(255,255,255,0.7)" : "var(--muted-foreground)",
                  }}
                >
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
