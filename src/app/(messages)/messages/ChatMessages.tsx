"use client";

interface Message {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

interface Props {
  messages: Message[];
}

export default function ChatMessages({ messages }: Props) {
  return (
    <div className="flex flex-col flex-1 overflow-y-auto p-4">
      <div className="space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className="bg-transparent p-3 rounded-lg">
            <div className="font-bold text-sm">{msg.author}</div>
            <div className="text-sm mt-1">{msg.text}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {msg.timestamp}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
