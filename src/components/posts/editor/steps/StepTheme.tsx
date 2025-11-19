"use client";

import { Button } from "@/components/ui/button";

interface StepThemeProps {
  theme: "light" | "dark" | "auto";
  setTheme: (theme: "light" | "dark" | "auto") => void;
  onNext: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
}

const options: { value: "light" | "dark" | "auto"; label: string; description: string }[] = [
  { value: "light", label: "Светлая", description: "Светлый фон и тёмный текст" },
  { value: "dark", label: "Тёмная", description: "Тёмный фон и светлый текст" },
  { value: "auto", label: "Автоматическая", description: "Следовать системным настройкам" },
];

export default function StepTheme({ theme, setTheme, onNext, onPrev, isSubmitting }: StepThemeProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        {options.map((opt) => {
          const active = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTheme(opt.value)}
              className={[
                "w-full flex items-start gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                active
                  ? "border-[hsl(var(--accent))] bg-[hsl(var(--accent-soft))]"
                  : "border-border bg-[hsl(var(--card))] hover:bg-[hsl(var(--muted))]",
              ].join(" ")}
            >
              <span
                className={[
                  "mt-1 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border",
                  active
                    ? "border-[hsl(var(--accent))] bg-[hsl(var(--accent))]"
                    : "border-border bg-[hsl(var(--background))]",
                ].join(" ")}
              >
                {active && <span className="h-2 w-2 rounded-full bg-[hsl(var(--accent-foreground))]" />}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-[hsl(var(--foreground))]">
                  {opt.label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {opt.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Button onClick={onPrev} disabled={isSubmitting} variant="outline">
          Назад
        </Button>
        <Button onClick={onNext} disabled={isSubmitting}>
          Опубликовать
        </Button>
      </div>
    </div>
  );
}
