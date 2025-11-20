"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

type PostEditorType = "quote" | "article" | "photo" | "video" | "moment" | "clip";

interface StepCategoryProps {
  postType: PostEditorType;
  title: string;
  setTitle: (value: string) => void;
  selectedCategories: string[];
  setSelectedCategories: (value: string[]) => void;
  onNext: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
  textValue: string;
  setTextValue: (value: string) => void;
  categories: string[];
}

const LIMITS: Record<
  PostEditorType,
  {
    min: number;
    max?: number;
  }
> = {
  quote: { min: 50, max: 200 },
  article: { min: 300 }, // без верхнего лимита
  photo: { min: 50, max: 1000 },
  video: { min: 50, max: 500 },
  moment: { min: 50, max: 200 },
  clip: { min: 50, max: 200 },
};

export default function StepCategory({
  postType,
  title,
  setTitle,
  selectedCategories,
  setSelectedCategories,
  onNext,
  onPrev,
  isSubmitting,
  textValue,
  setTextValue,
  categories,
}: StepCategoryProps) {
  const { min: minLength, max: maxLength } = LIMITS[postType];
  const titleLimit = 120;
  const isArticle = postType === "article";

  const [articleLength, setArticleLength] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  const editor = useEditor({
    extensions: [StarterKit],
    content: textValue || "",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const plain = editor.getText();
      setTextValue(html);
      setArticleLength(plain.length);
    },
  });

  React.useEffect(() => {
    if (editor && isArticle && textValue && textValue !== editor.getHTML()) {
      editor.commands.setContent(textValue);
    }
  }, [editor, isArticle, textValue]);

  const length = isArticle ? articleLength : textValue.length;
  const maxCategories = 3;

  const isTooShort = length > 0 && length < minLength;
  const isTooLong = typeof maxLength === "number" && length > maxLength;
  const isLengthValid =
    length >= minLength && (!maxLength || length <= maxLength);

  const isTitleValid = !isArticle || title.trim().length > 0;
  const canSubmit =
    !isSubmitting &&
    selectedCategories.length > 0 &&
    isLengthValid &&
    isTitleValid;

  const toggleCategory = (value: string) => {
    if (selectedCategories.includes(value)) {
      setSelectedCategories(selectedCategories.filter((v) => v !== value));
    } else {
      if (selectedCategories.length >= maxCategories) return;
      setSelectedCategories([...selectedCategories, value]);
    }
  };

  const clearCategory = (value: string) => {
    setSelectedCategories(selectedCategories.filter((v) => v !== value));
  };

  const canSelectMore = selectedCategories.length < maxCategories;

  // Текст счётчика в стиле комментариев
  let counterText: string;
  if (length === 0) {
    if (maxLength) {
      counterText = `от ${minLength} до ${maxLength} символов`;
    } else {
      counterText = `минимум ${minLength} символов`;
    }
  } else if (isTooShort) {
    counterText = `${length}/${minLength}`;
  } else {
    const denom = maxLength ?? minLength;
    counterText = `${length}/${denom}`;
  }

  const counterClass = cn(
    "mt-1 text-[11px] text-muted-foreground",
    length === 0
      ? "opacity-70"
      : isLengthValid && !isTooLong
        ? "text-emerald-500"
        : "text-destructive",
  );

  const textareaMaxLength = !isArticle && maxLength ? maxLength : undefined;

  return (
    <div className="flex flex-col gap-4">
      {isArticle ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Заголовок статьи</label>
            <Input
              value={title}
              onChange={(e) => {
                if (e.target.value.length <= titleLimit) {
                  setTitle(e.target.value);
                }
              }}
              placeholder="Краткий заголовок"
            />
            <span className="text-xs text-muted-foreground">
              {title.length} / {titleLimit} символов
            </span>
          </div>

          <div className="rounded-lg border border-border bg-[hsl(var(--card))]">
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-[hsl(var(--background))] text-xs font-semibold hover:bg-[hsl(var(--muted))]"
              >
                <span className="font-bold">B</span>
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-[hsl(var(--background))] text-xs font-semibold hover:bg-[hsl(var(--muted))]"
              >
                <span className="italic">I</span>
              </button>
            </div>
            <div className="px-3 py-2 min-h-[160px] max-h-[40vh] overflow-y-auto">
              <EditorContent
                editor={editor}
                className="prose prose-sm max-w-none dark:prose-invert focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <textarea
          className="w-full px-3 py-2 rounded-lg border border-border bg-[hsl(var(--card))] text-[hsl(var(--foreground))] placeholder:text-muted-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] max-h-[40vh] overflow-y-auto"
          placeholder="Введите текст"
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          rows={5}
          maxLength={textareaMaxLength}
        />
      )}

      <div className={counterClass}>{counterText}</div>

      <div className="flex flex-col gap-1">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
            >
              {selectedCategories.length === 0 ? (
                <span className="text-muted-foreground">Выберите до 3 категорий</span>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {selectedCategories.map((cat) => (
                    <Badge
                      key={cat}
                      variant="secondary"
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>{cat}</span>
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearCategory(cat);
                        }}
                      />
                    </Badge>
                  ))}
                </div>
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
            <Command className="h-auto">
              <CommandInput placeholder="Найти категорию..." />
              <CommandList className="max-h-60 overflow-y-auto">
                <CommandEmpty>Ничего не найдено</CommandEmpty>
                <CommandGroup>
                  {categories.map((cat) => {
                    const isSelected = selectedCategories.includes(cat);
                    const disabled = !isSelected && !canSelectMore;
                    return (
                      <CommandItem
                        key={cat}
                        value={cat}
                        disabled={disabled}
                        onSelect={() => toggleCategory(cat)}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                        />
                        {cat}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <span className="text-xs text-muted-foreground">
          Можно выбрать до {maxCategories} категорий
        </span>
      </div>

      <div className="flex gap-2">
        <Button onClick={onPrev} disabled={isSubmitting} variant="outline">
          Назад
        </Button>
        <Button onClick={onNext} disabled={!canSubmit}>
          Опубликовать
        </Button>
      </div>
    </div>
  );
}
