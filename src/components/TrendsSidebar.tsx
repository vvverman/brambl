'use client';

import { useState, useEffect, useCallback } from 'react';
import { SendHorizonal, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import UserAvatar from './UserAvatar';
import { formatRelativeDate } from '@/lib/utils';
import Link from 'next/link';

interface ChatMessage {
  id: string;
  content: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  createdAt: Date;
}

export default function TrendsSidebar() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchMessages = useCallback(async () => {
    const res = await fetch('/api/chat/global');
    const data = await res.json();
    setMessages(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setSending(true);
    const res = await fetch('/api/chat/global', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: input }),
    });
    if (res.ok) {
      setInput('');
      await fetchMessages();
    }
    setSending(false);
  };

  if (loading) return <div className="pt-7">Загрузка...</div>;

  return (
    <div className="pt-7">
      <div className="w-[350px] h-[450px] border border-borderstroke rounded-lg overflow-hidden flex flex-col bg-transparent">
        <div className="p-3 bg-transparent font-semibold border-b border-borderstroke text-sm">Глобальный чат</div>
        <div className="flex-1 overflow-y-auto p-2 bg-transparent space-y-2">
          {messages.length === 0 ? (
            <div className="text-gray-500 text-xs">Нет сообщений</div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="flex gap-2">
                <Link href={`/users/${msg.user.username}`} className="flex-shrink-0 pt-0.5">
                  <UserAvatar avatarUrl={msg.user.avatarUrl} size={24} />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex gap-1">
                    <Link 
                      href={`/users/${msg.user.username}`}
                      className="font-bold text-xs hover:underline underline-offset-2"
                    >
                      @{msg.user.username}
                    </Link>
                    <span className="text-muted-foreground text-xs">
                      {formatRelativeDate(new Date(msg.createdAt))}
                    </span>
                  </div>
                  <p className="text-xs mt-1 break-words">{msg.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <form onSubmit={sendMessage} className="flex w-full items-center gap-2 p-2 border-t border-borderstroke bg-transparent">
          <Input
            placeholder="Сообщение..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="rounded-full flex-1"
            maxLength={500}
          />
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            disabled={!input.trim() || sending}
          >
            {!sending ? (
              <SendHorizonal size={20} />
            ) : (
              <Loader2 className="animate-spin" size={20} />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
