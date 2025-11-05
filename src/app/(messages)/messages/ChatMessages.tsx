"use client";

import { useSession } from "@/app/(main)/SessionProvider";
import Link from "next/link";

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
                className="p-3 rounded-lg max-w-xs break-words text-white"
                style={{
                  backgroundColor: isOwnMessage ? "#2107BE" : "#505050",
                }}
              >
                {!isOwnMessage && (
                  <div className="mb-1">
                    <Link
                      href={`/users/${msg.sender.username}`}
                      className="font-semibold text-sm hover:underline underline-offset-2"
                    >
                      @{msg.sender.username}
                    </Link>
                  </div>
                )}
                <div className="text-sm">{msg.content}</div>
                <div className="text-xs mt-1 opacity-70">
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
