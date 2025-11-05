'use client';

import { useState, useEffect, useCallback } from 'react';

export default function TrendsSidebar() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    const res = await fetch('/api/chat/global');
    const data = await res.json();
    setMessages(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Polling 5s
    return () => clearInterval(interval);
  }, [fetchMessages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const res = await fetch('/api/chat/global', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: input }),
    });
    if (res.ok) {
      setInput('');
      fetchMessages(); // Refresh after send
    }
  };

  if (loading) return <div className="pt-7">Загрузка...</div>;

  return (
    <div className="pt-7">
      <div className="w-[350px] h-[450px] border border-borderstroke rounded-lg overflow-hidden flex flex-col bg-transparent">
        <div className="p-3 bg-transparent font-semibold border-b border-borderstroke">Глобальный чат</div>
        <div className="flex-1 overflow-y-auto p-2 bg-transparent">
          {messages.length === 0 ? (
            <div className="text-gray-500 text-sm">Нет сообщений</div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="mb-2 text-sm">
                <span className="font-semibold">{msg.user.displayName || 'User'}:</span> {msg.content}
                <div className="text-xs text-gray-400 ml-4">{new Date(msg.createdAt).toLocaleTimeString('ru-RU')}</div>
              </div>
            ))
          )}
        </div>
        <div className="p-2 border-t border-borderstroke flex bg-transparent">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            className="flex-1 border border-borderstroke rounded px-2 py-1 mr-2 bg-black text-white"
            placeholder="Сообщение..."
            maxLength={500}
          />
          <button onClick={sendMessage} className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600">
            Отправить
          </button>
        </div>
      </div>
    </div>
  );
}
