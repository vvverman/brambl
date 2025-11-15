"use client";

import { Button } from "@/components/ui/button";

interface StepThemeProps {
  theme: "light" | "dark" | "auto";
  setTheme: (theme: "light" | "dark" | "auto") => void;
  onNext: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
}

export default function StepTheme({ theme, setTheme, onNext, onPrev, isSubmitting }: StepThemeProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label>
          <input
            type="radio"
            name="theme"
            value="light"
            checked={theme === "light"}
            onChange={() => setTheme("light")}
          />
          Светлая
        </label>
      </div>
      <div>
        <label>
          <input
            type="radio"
            name="theme"
            value="dark"
            checked={theme === "dark"}
            onChange={() => setTheme("dark")}
          />
          Тёмная
        </label>
      </div>
      <div>
        <label>
          <input
            type="radio"
            name="theme"
            value="auto"
            checked={theme === "auto"}
            onChange={() => setTheme("auto")}
          />
          Автоматическая
        </label>
      </div>
      <div className="flex gap-2">
        <Button onClick={onPrev} disabled={isSubmitting}>Назад</Button>
        <Button onClick={onNext} disabled={isSubmitting}>Опубликовать</Button>
      </div>
    </div>
  );
}
