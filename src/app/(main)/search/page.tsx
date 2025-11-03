"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SearchTab = "all" | "users" | "channels" | "communities";

interface SearchResult {
  id: string;
  name: string;
  type: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchTab>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${activeTab}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, activeTab]);

  return (
    <main className="w-full space-y-5">
      <div className="rounded-2xl bg-transparent p-5 shadow-sm">
        <input
          type="text"
          placeholder="Поиск..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-black border border-borderstroke rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl bg-transparent p-5 shadow-sm">
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as SearchTab)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">Всё</TabsTrigger>
            <TabsTrigger value="users">Юзеры</TabsTrigger>
            <TabsTrigger value="channels">Каналы</TabsTrigger>
            <TabsTrigger value="communities">Группы</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-3 mt-5">
            {loading && <div className="text-center text-gray-400">Загрузка...</div>}
            {!loading && results.length === 0 && query && (
              <div className="text-center text-gray-400">Ничего не найдено</div>
            )}
            {!loading && results.length > 0 && (
              <div className="space-y-2">
                {results.map((result) => (
                  <div key={result.id} className="p-3 rounded-lg border border-borderstroke hover:bg-gray-900 cursor-pointer">
                    <p className="font-semibold">{result.name}</p>
                    <p className="text-sm text-gray-400">{result.type}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
