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
import StepMomentEdit from "./steps/StepMomentEdit";
import {
  PostEditorType,
  BackendPostType,
  mapPostType,
  mapBackendTypeToEditorType,
  uploadImages,
  uploadMomentMedia,
  getVideoDurationMs,
} from "./postEditorHelpers";

interface FileWithPreview {
  id: string;
  file: File | null;
  preview: string;
  type: "image" | "video";
}

interface PostEditorWizardProps {
  onSuccess?: () => void;
}

export default function PostEditorWizard({ onSuccess }: PostEditorWizardProps) {
  const { userId, initialPostData, initialPostType } = usePostCreation();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [postType, setPostType] = useState<PostEditorType>("photo");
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

    if (backendType === "PHOTO" || backendType === "MOMENT") {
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
    const rawContent = content ?? "";
    const plainContent = rawContent
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const length = plainContent.length;

    if (postType === "photo") {
      if (length < 50 || length > 1000) {
        alert("Текст фотопоста должен содержать от 50 до 1000 символов");
        return;
      }
    }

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

    // ===== МОМЕНТ (STORY) =====
    if (postType === "moment") {
      const filesToUpload = attachments
        .map((a) => a.file)
        .filter((f): f is File => Boolean(f));

      if (filesToUpload.length === 0) {
        alert("Добавьте хотя бы одно медиа для момента");
        return;
      }

      const fileForUpload = filesToUpload[0];

      const isVideo = fileForUpload.type.startsWith("video/");
      const isImage = fileForUpload.type.startsWith("image/");

      if (!isVideo && !isImage) {
        alert("Поддерживаются только изображения и видео");
        return;
      }

      setIsSubmitting(true);
      try {
        let durationMs: number | null = null;

        if (isVideo) {
          durationMs = await getVideoDurationMs(fileForUpload);

          // допуская небольшую погрешность кодека: до 16 000 мс
          if (durationMs < 200 || durationMs > 16000) {
            alert("Длительность видео-момента должна быть не более 15 секунд");
            setIsSubmitting(false);
            return;
          }
        }

        const mediaUrl = await uploadMomentMedia(fileForUpload);

        const response = await fetch("/api/moments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mediaUrl,
            mediaType: isVideo ? "VIDEO" : "IMAGE",
            text: content || null,
            durationMs: isVideo ? durationMs : null,
            groupId: null,
            overlayJson: null,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          alert(
            "Ошибка при создании момента: " +
              (errorData.error ?? "Неизвестная ошибка"),
          );
          setIsSubmitting(false);
          return;
        }

        toast.success("Момент опубликован");

        router.refresh();

        if (onSuccess) onSuccess();

        setTitle("");
        setContent("");
        setAttachments([]);
        setCroppedPreviews([]);
        setCroppedFiles([]);
        setSelectedCategories([]);
        setPostType("photo");
        setStep(1);
      } catch (error) {
        alert(
          "Ошибка при создании момента: " +
            (error instanceof Error ? error.message : String(error)),
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    // ===== ДАЛЬШЕ — ОБЫЧНЫЕ ПОСТЫ (PHOTO, CLIP) =====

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

    setIsSubmitting(true);
    try {
      let imageUrls: string[] = [];

      if (postType === "photo") {
        if (croppedFiles.length > 0) {
          imageUrls = await uploadImages(croppedFiles);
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
      setPostType("photo");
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
    if (type === "photo" || type === "moment") {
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
    } else if (postType === "moment") {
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

      {(postType === "photo" || postType === "moment") && step === 2 && (
        <StepUpload
          attachments={attachments as any}
          setAttachments={setAttachments as any}
          maxFiles={postType === "moment" ? 1 : undefined}
          autoNextOnFirst={postType === "moment"}
          hideNext={postType === "moment"}
          onNext={() => {
            if (postType === "photo") {
              setStep(3);
            } else {
              setStep(3);
            }
          }}
          onPrev={isEditMode ? () => setStep(2) : () => setStep(1)}
        />
      )}

      {postType === "photo" && step === 3 && (
        <StepCrop
          attachments={attachments.filter(
            (a) => a.type === "image",
          ) as any}
          croppedPreviews={croppedPreviews}
          setCroppedPreviews={setCroppedPreviews}
          setCroppedFiles={setCroppedFiles}
          onComplete={undefined}
          onNextStep={handleCropNextStep}
          onPrev={handleCropPrev}
        />
      )}

      {postType === "moment" && step === 3 && (
        <StepMomentEdit
          attachments={attachments as any}
          setAttachments={setAttachments as any}
          onPrev={() => setStep(2)}
          onNext={() => setStep(4)}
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
