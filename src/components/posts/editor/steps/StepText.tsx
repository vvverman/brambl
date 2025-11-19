"use client";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface StepTextProps {
  content: string;
  setContent: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const CHAR_LIMIT = 2000;

export default function StepText({ content, setContent, onSubmit, isSubmitting }: StepTextProps) {
  const length = content.length;

  return (
    <div className="flex flex-col gap-4">
      <Textarea
        placeholder="Введите текст поста..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={6}
        maxLength={CHAR_LIMIT}
      />
      <div className="text-sm text-muted-foreground">
        {length} / {CHAR_LIMIT} символов
      </div>
      <Button onClick={onSubmit} disabled={isSubmitting || !content.trim()}>
        Опубликовать
      </Button>
    </div>
  );
}
