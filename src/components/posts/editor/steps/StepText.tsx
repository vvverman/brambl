"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea"; // пример компонента из shadcn UI
import { Button } from "@/components/ui/button";

interface StepTextProps {
  content: string;
  setContent: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function StepText({ content, setContent, onSubmit, isSubmitting }: StepTextProps) {
  return (
    <div className="flex flex-col gap-4">
      <Textarea
        placeholder="Введите текст поста..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={6}
      />
      <Button onClick={onSubmit} disabled={isSubmitting || !content.trim()}>
        Опубликовать
      </Button>
    </div>
  );
}
