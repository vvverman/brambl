"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Notifications from "../../notifications/Notifications";
import { X } from "lucide-react";

export default function NotificationsOverlay() {
  const router = useRouter();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("notifications-open");
    return () => {
      root.classList.remove("notifications-open");
    };
  }, []);

  const handleClose = () => {
    router.back();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-stretch justify-end"
      onClick={handleBackdropClick}
    >
      <div className="relative flex h-full w-1/3 min-w-[320px] max-w-xl border-l border-border bg-[hsl(var(--background))] shadow-xl animate-in slide-in-from-right duration-200">
        <button
          type="button"
          aria-label="Закрыть"
          onClick={handleClose}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--card))] text-muted-foreground shadow-sm transition-transform hover:scale-105 hover:bg-[hsl(var(--card))]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--link))]"
        >
          <X className="h-4 w-4" />
        </button>

        <main className="flex-1 min-w-0 flex flex-col space-y-5 p-5 overflow-y-auto">
          <div className="rounded-2xl bg-transparent">
            <h1 className="text-xl font-bold">Notifications</h1>
          </div>
          <Notifications />
        </main>
      </div>
    </div>
  );
}
