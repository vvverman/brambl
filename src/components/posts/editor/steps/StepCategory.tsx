"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface StepCategoryProps {
  category: string;
  setCategory: (value: string) => void;
  onNext: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
  textValue: string;
  setTextValue: (value: string) => void;
  categories: string[];
}

export default function StepCategory({
  category,
  setCategory,
  onNext,
  onPrev,
  isSubmitting,
  textValue,
  setTextValue,
  categories,
}: StepCategoryProps) {
  const charLimit = 1000;

  return (
    <div className="flex flex-col gap-4">
      <textarea
        className="w-full p-2 border rounded"
        placeholder="Введите текст"
        value={textValue}
        onChange={(e) => setTextValue(e.target.value)}
        rows={5}
        maxLength={charLimit}
      />
      <div className="text-sm text-muted-foreground">
        {textValue.length} / {charLimit} символов
      </div>
      <Select value={category} onValueChange={setCategory}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Выберите категорию" />
        </SelectTrigger>
        <SelectContent>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex gap-2">
        <Button onClick={onPrev} disabled={isSubmitting}>
          Назад
        </Button>
        <Button onClick={onNext} disabled={isSubmitting || !category || !textValue}>
          Опубликовать
        </Button>
      </div>
    </div>
  );
}
