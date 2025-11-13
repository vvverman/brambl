"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Home, TrendingUp, Plus, MessageCircle, User } from "lucide-react";
import { useSession } from "@/app/(main)/SessionProvider";
import { usePostCreation } from "@/context/PostCreationContext";
import MessagesButton from "@/app/(main)/MessagesButton";
import NotificationsButton from "@/app/(main)/NotificationsButton";
import UserButton from "@/components/UserButton";
import { Bookmark, Users, UserCheck, Search } from "lucide-react";

export default function MobileNavigation({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSession();
  const { openDialog } = usePostCreation();

  return (
    <div className="flex flex-col min-h-screen w-full min-w-[320px] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] relative">

      {/* Верхняя панель */}
      <header className="flex items-center h-10 px-3 border-b border-borderstroke bg-[hsl(var(--background))] z-20">
        <button
          aria-label="Открыть меню"
          className="p-1 rounded hover:bg-[hsl(var(--secondary))] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={24} />
        </button>
        <div className="flex-1 text-center font-bold text-[hsl(var(--foreground))]">BRAMBL</div>
      </header>

      {/* Модальное боковое меню */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex" onClick={() => setSidebarOpen(false)}>
          <aside className="w-72 bg-[hsl(var(--background))] h-full p-4" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3 rounded-full bg-gray-900 p-2">
              <UserButton />
              <div className="flex flex-col ml-2">
                <span className="font-bold text-[hsl(var(--foreground))]">{user.displayName}</span>
                <span className="text-sm text-muted-foreground">@{user.username}</span>
              </div>
            </div>
            <button
              onClick={() => {
                setSidebarOpen(false);
                openDialog();
              }}
              className="w-full rounded-full bg-accent text-white hover:opacity-90 px-4 py-2 font-semibold mb-4"
            >
              Опубликовать
            </button>
            <nav className="flex flex-col gap-1 mt-2 text-[hsl(var(--foreground))]">
              <Link href="/" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><Home /><span>Home</span></Link>
              <Link href="/search" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><Search /><span>Search</span></Link>
              <MessagesButton initialState={{ unreadCount: 0 }} />
              <Link href="/communities" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><Users /><span>Communities</span></Link>
              <Link href="/friends" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><UserCheck /><span>Friends</span></Link>
              <NotificationsButton initialState={{ unreadCount: 0 }} />
              <Link href="/bookmarks" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><Bookmark /><span>Bookmarks</span></Link>
              {user && (
                <Link href={`/users/${user.username}`} className="flex items-center gap-2 px-2 py-2 rounded hover:bg-[hsl(var(--secondary))]"><User /><span>Profile</span></Link>
              )}
            </nav>
            <button className="mt-4 w-full py-2 rounded bg-[hsl(var(--secondary))]" onClick={() => setSidebarOpen(false)}>Закрыть</button>
          </aside>
        </div>
      )}

      {/* Основной контент */}
      <main className="flex-1 overflow-auto p-2 text-[hsl(var(--foreground))] mb-12">
        {children}
      </main>

      {/* Нижняя панель навигации (фиксировано по низу) */}
      <nav className="flex justify-around items-center h-12 border-t border-borderstroke bg-[hsl(var(--background))] fixed bottom-0 left-0 right-0 z-30">
        <Link href="/" className="flex flex-col items-center gap-1 text-sm hover:text-blue-500 text-[hsl(var(--foreground))]">
          <Home size={20} />
        </Link>
        <Link href="/search" className="flex flex-col items-center gap-1 text-sm hover:text-blue-500 text-[hsl(var(--foreground))]">
          <TrendingUp size={20} />
        </Link>
        <button 
          onClick={openDialog}
          className="flex flex-col items-center gap-1 text-sm hover:text-blue-500 text-[hsl(var(--foreground))]"
          aria-label="Создать пост"
        >
          <Plus size={20} />
        </button>
        <Link href="/messages" className="flex flex-col items-center gap-1 text-sm hover:text-blue-500 text-[hsl(var(--foreground))]">
          <MessageCircle size={20} />
        </Link>
        <Link href={user ? `/users/${user.username}` : "/profile"} className="flex flex-col items-center gap-1 text-sm hover:text-blue-500 text-[hsl(var(--foreground))]">
          <User size={20} />
        </Link>
      </nav>
    </div>
  );
}
