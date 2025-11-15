"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePostCreation } from "@/context/PostCreationContext";
import StepTypeSelect from "./steps/StepTypeSelect";
import StepUpload from "./steps/StepUpload";
import StepCrop from "./steps/StepCrop";
import StepCategory from "./steps/StepCategory";

type PostType = "text" | "photo" | "video";

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image" | "video";
}

interface PostEditorWizardProps {
  onSuccess?: () => void;
}

export default function PostEditorWizard({ onSuccess }: PostEditorWizardProps) {
  const { userId } = usePostCreation();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [postType, setPostType] = useState<PostType>("text");
  const [attachments, setAttachments] = useState<FileWithPreview[]>([]);
  const [croppedPreviews, setCroppedPreviews] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        setCategories(data.categories ?? []);
      } catch {
        setCategories([]);
      }
    }
    fetchCategories();
  }, []);

  const handleSubmit = async () => {
    if (!postType) {
      alert("Выберите тип поста");
      return;
    }
    if (!category) {
      alert("Выберите категорию поста");
      return;
    }
    if (postType !== "text" && croppedPreviews.length === 0) {
      alert("Добавьте хотя бы одно изображение");
      return;
    }
    if (!userId) {
      alert("Пользователь не авторизован");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        type: postType,
        content,
        postCategoryId: category,
        images: postType === "text" ? [] : croppedPreviews,
      };

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert("Ошибка при публикации: " + (errorData.error ?? "Неизвестная ошибка"));
        setIsSubmitting(false);
        return;
      }

      queryClient.invalidateQueries(["post-feed", "user-posts", userId]);

      toast.success("Пост успешно опубликован");

      if (onSuccess) onSuccess();

      setContent("");
      setAttachments([]);
      setCroppedPreviews([]);
      setCategory("");
      setStep(1);
    } catch (error) {
      alert("Ошибка при публикации: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsSubmitting(false);
    }
  };

  function handleSelectType(type: PostType) {
    setPostType(type);
    if (type === "text") setStep(4);
    else if (type === "photo") setStep(2);
    else if (type === "video") setStep(4);
  }

  function handleCropNextStep() {
    setStep(4);
  }
  function handleCropPrev() {
    setStep(2);
  }

  function handleCategoryNext() {
    handleSubmit();
  }

  function handleCategoryPrev() {
    if (postType === "photo") setStep(3);
    else setStep(1);
  }

  return (
    <div>
      {step === 1 && <StepTypeSelect selected={postType} setSelected={handleSelectType} />}
      {postType === "photo" && step === 2 && (
        <StepUpload attachments={attachments} setAttachments={setAttachments} onNext={() => setStep(3)} onPrev={() => setStep(1)} />
      )}
      {postType === "photo" && step === 3 && (
        <StepCrop
          attachments={attachments}
          croppedPreviews={croppedPreviews}
          setCroppedPreviews={setCroppedPreviews}
          onNextStep={handleCropNextStep}
          onPrev={handleCropPrev}
        />
      )}
      {step === 4 && (
        <StepCategory
          category={category}
          setCategory={setCategory}
          onNext={handleCategoryNext}
          onPrev={handleCategoryPrev}
          isSubmitting={isSubmitting}
          textValue={content}
          setTextValue={setContent}
          categories={categories}
        />
      )}
    </div>
  );
}
