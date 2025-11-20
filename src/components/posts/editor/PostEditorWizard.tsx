"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { usePostCreation } from "@/context/PostCreationContext";
import StepTypeSelect from "./steps/StepTypeSelect";
import StepUpload from "./steps/StepUpload";
import StepCrop from "./steps/StepCrop";
import StepCategory from "./steps/StepCategory";

type PostEditorType =
  | "quote"
  | "article"
  | "photo"
  | "video"
  | "moment"
  | "clip";

type BackendPostType =
  | "QUOTE"
  | "ARTICLE"
  | "PHOTO"
  | "VIDEO"
  | "MOMENT"
  | "CLIP";

interface FileWithPreview {
  id: string;
  file: File | null;
  preview: string;
  type: "image" | "video";
}

interface PostEditorWizardProps {
  onSuccess?: () => void;
}

function mapPostType(type: PostEditorType): BackendPostType {
  switch (type) {
    case "quote":
      return "QUOTE";
    case "article":
      return "ARTICLE";
    case "photo":
      return "PHOTO";
    case "video":
      return "VIDEO";
    case "moment":
      return "MOMENT";
    case "clip":
      return "CLIP";
  }
}

function mapBackendTypeToEditorType(type: BackendPostType): PostEditorType {
  switch (type) {
    case "QUOTE":
      return "quote";
    case "ARTICLE":
      return "article";
    case "PHOTO":
      return "photo";
    case "VIDEO":
      return "video";
    case "MOMENT":
      return "moment";
    case "CLIP":
      return "clip";
  }
}

async function uploadCroppedImages(files: File[]): Promise<string[]> {
  if (files.length === 0) return [];

  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });

  const res = await fetch("/api/uploads/images", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Не удалось загрузить изображения");
  }

  const data = (await res.json()) as { urls?: string[] };
  return data.urls ?? [];
}

export default function PostEditorWizard({ onSuccess }: PostEditorWizardProps) {
  const { userId, initialPostData, initialPostType } = usePostCreation();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [postType, setPostType] = useState<PostEditorType>("article");
  const [attachments, setAttachments] = useState<FileWithPreview[]>([]);
  const [croppedPreviews, setCroppedPreviews] = useState<string[]>([]);
  const [croppedFiles, setCroppedFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = Boolean(initialPostData?.id);

  useEffect(() => {
    if (!initialPostData) return;

    const backendType = initialPostData.type as BackendPostType;
    const editorType = mapBackendTypeToEditorType(backendType);

    setPostType(editorType);
    setTitle(initialPostData.title ?? "");
    setContent(initialPostData.content ?? "");
    setSelectedCategories(initialPostData.categories ?? []);

    if (backendType === "PHOTO" && initialPostData.attachments?.length) {
      const mapped: FileWithPreview[] = initialPostData.attachments
        .filter((m) => m.type === "IMAGE")
        .map((m) => ({
          id: m.id,
          file: null,
          preview: m.url,
          type: "image",
        }));
      setAttachments(mapped);
    } else {
      setAttachments([]);
    }

    if (backendType === "PHOTO") {
      setStep(2);
    } else {
      setStep(4);
    }
  }, [initialPostData]);

  useEffect(() => {
    if (isEditMode) return;
    if (!initialPostType) return;

    const backendType = initialPostType as BackendPostType;
    const editorType = mapBackendTypeToEditorType(backendType);
    setPostType(editorType);

    if (backendType === "PHOTO") {
      setStep(2);
    } else {
      setStep(4);
    }
  }, [initialPostType, isEditMode]);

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
    if (selectedCategories.length === 0) {
      alert("Выберите хотя бы одну категорию поста");
      return;
    }

    const hasAnyPhoto =
      postType === "photo" &&
      (croppedFiles.length > 0 ||
        attachments.some((a) => a.type === "image"));

    if (postType === "photo" && !hasAnyPhoto) {
      alert("Добавьте хотя бы одно изображение");
      return;
    }

    const rawContent = content ?? "";
    const plainContent = rawContent
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const length = plainContent.length;

    // Фото: 50–1000 символов
    if (postType === "photo") {
      if (length < 50 || length > 1000) {
        alert("Текст фотопоста должен содержать от 50 до 1000 символов");
        return;
      }
    }

    // Цитата: 50–200 символов
    if (postType === "quote") {
      if (length < 50 || length > 200) {
        alert("Цитата должна содержать от 50 до 200 символов");
        return;
      }
    }

    // Статья: минимум 300 символов
    if (postType === "article") {
      if (!title.trim()) {
        alert("Введите заголовок статьи");
        return;
      }
      if (length < 300) {
        alert("Статья должна содержать минимум 300 символов текста");
        return;
      }
    }

    // Видео: 50–500 символов
    if (postType === "video") {
      if (length < 50 || length > 500) {
        alert("Текст видеопоста должен содержать от 50 до 500 символов");
        return;
      }
    }

    // Момент и клип: 50–200 символов
    if (postType === "moment" || postType === "clip") {
      if (length < 50 || length > 200) {
        alert("Текст должен содержать от 50 до 200 символов");
        return;
      }
    }

    if (!userId) {
      alert("Пользователь не авторизован");
      return;
    }

    setIsSubmitting(true);
    try {
      let imageUrls: string[] = [];

      if (postType === "photo") {
        if (croppedFiles.length > 0) {
          imageUrls = await uploadCroppedImages(croppedFiles);
        } else {
          imageUrls = attachments
            .filter((a) => a.type === "image" && a.preview)
            .map((a) => a.preview);
        }

        if (imageUrls.length === 0) {
          alert("Не удалось получить изображения для поста");
          setIsSubmitting(false);
          return;
        }
      }

      const payload = {
        type: mapPostType(postType),
        title: title.trim() || null,
        content,
        postCategoryIds: selectedCategories,
        images: postType === "photo" ? imageUrls : [],
      };

      const url = isEditMode
        ? `/api/posts/${initialPostData!.id}`
        : "/api/posts";
      const method = isEditMode ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        alert(
          "Ошибка при публикации: " +
            (errorData.error ?? "Неизвестная ошибка"),
        );
        setIsSubmitting(false);
        return;
      }

      await queryClient.invalidateQueries(["post-feed", "user-posts", userId]);

      toast.success(isEditMode ? "Пост обновлён" : "Пост успешно опубликован");

      router.refresh();

      if (onSuccess) onSuccess();

      setTitle("");
      setContent("");
      setAttachments([]);
      setCroppedPreviews([]);
      setCroppedFiles([]);
      setSelectedCategories([]);
      setPostType("article");
      setStep(1);
    } catch (error) {
      alert(
        "Ошибка при публикации: " +
          (error instanceof Error ? error.message : String(error)),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  function handleSelectType(type: PostEditorType) {
    setPostType(type);
    if (type === "photo") {
      setStep(2);
    } else {
      setStep(4);
    }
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
    if (postType === "photo") {
      setStep(3);
    } else if (!isEditMode) {
      setStep(1);
    }
  }

  return (
    <div>
      {!isEditMode && step === 1 && (
        <StepTypeSelect selected={postType} setSelected={handleSelectType} />
      )}
      {postType === "photo" && step === 2 && (
        <StepUpload
          attachments={attachments}
          setAttachments={setAttachments}
          onNext={() => setStep(3)}
          onPrev={isEditMode ? () => setStep(2) : () => setStep(1)}
        />
      )}
      {postType === "photo" && step === 3 && (
        <StepCrop
          attachments={attachments as any}
          croppedPreviews={croppedPreviews}
          setCroppedPreviews={setCroppedPreviews}
          setCroppedFiles={setCroppedFiles}
          onComplete={undefined}
          onNextStep={handleCropNextStep}
          onPrev={handleCropPrev}
        />
      )}
      {step === 4 && (
        <StepCategory
          postType={postType}
          title={title}
          setTitle={setTitle}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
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
