"use client";

import { useRouter } from "next/navigation";

export default function MomentTopBar() {
  const router = useRouter();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      router.push("/");
    }
  };

  const handleClose = () => {
    handleBack();
  };

  return (
    <div className="flex h-16 w-full items-center bg-[hsl(var(--background))] border-b border-border px-4">
      <button
        type="button"
        className="flex h-10 items-center px-3 rounded-md border border-border text-sm text-foreground hover:bg-[hsl(var(--foreground))]/10"
        onClick={handleBack}
      >
        Назад
      </button>
      <div className="flex-1" />
      <button
        type="button"
        className="flex h-10 items-center px-3 rounded-md border border-border text-sm text-foreground hover:bg-[hsl(var(--destructive))]/10"
        onClick={handleClose}
      >
        Закрыть
      </button>
    </div>
  );
}
