"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "./actions";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface CategoryOption {
  id: string;
  name: string;
}

interface Props {
  initialUsername: string;
  initialDisplayName: string;
  categories: CategoryOption[];
}

export default function SetupProfileForm({
  initialUsername,
  initialDisplayName,
  categories,
}: Props) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Разрешаем только латиницу, цифры и подчёркивания
    if (/^[a-zA-Z0-9_]*$/.test(value)) {
      setUsername(value);
    }
  };

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        return prev.filter((c) => c !== id);
      }
      if (prev.length >= 5) {
        // Не даём выбрать больше 5
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (selectedCategoryIds.length !== 5) {
      setError("Пожалуйста, выберите ровно 5 любимых тем.");
      setLoading(false);
      return;
    }

    const result = await updateProfile({
      username,
      displayName,
      favoriteCategoryIds: selectedCategoryIds,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      // Обновляем роутер чтобы перечитать сессию
      router.refresh();
      router.push("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Левая колонка: username + displayName */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={handleUsernameChange}
              required
              minLength={3}
              placeholder="Only Latin letters, numbers, and underscores"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Правая колонка: выбор 5 любимых тем */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                Любимые темы
              </p>
              <p className="text-xs text-muted-foreground">
                Выберите ровно 5 категорий, которые вам наиболее интересны.
              </p>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              Выбрано: {selectedCategoryIds.length} / 5
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isSelected = selectedCategoryIds.includes(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition-colors",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    isSelected
                      ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] border-transparent"
                      : "bg-background text-foreground border-border hover:bg-muted"
                  )}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Saving..." : "Save and Continue"}
      </Button>
    </form>
  );
}
