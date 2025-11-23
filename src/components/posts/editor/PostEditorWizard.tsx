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
import StepClipEdit from "./steps/StepClipEdit";
import StepCircleCrop, {
  CircleCrop as UICircleCrop,
} from "./steps/StepCircleCrop";
import {
  PostEditorType,
  BackendPostType,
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

  // Круговой кроп для kind = CIRCLE
  const [circleCrop, setCircleCrop] = useState<UICircleCrop | null>(null);

  const isEditMode = Boolean(initialPostData?.id);

  useEffect(() => {
    if (!initialPostData) return;

    const backendType = initialPostData.type as BackendPostType;
    const editorType = mapBackendTypeToEditorType(backendType);

    setPostType(editorType);
    setTitle(initialPostData.title ?? "");
    setContent(initialPostData.content ?? "");
    setSelectedCategories(initialPostData.categories ?? []);

    // circleCrop из базы, если есть
    // @ts-expect-error поле приходит из Prisma JSON
    setCircleCrop((initialPostData as any).circleCrop ?? null);

    if (
      (backendType === "PHOTO" ||
        backendType === "VIDEO" ||
        backendType === "CLIP" ||
        backendType === "CIRCLE") &&
      initialPostData.attachments?.length
    ) {
      const mapped: FileWithPreview[] = initialPostData.attachments.map((m) => ({
        id: m.id,
        file: null,
        preview: m.url,
        type: m.type === "VIDEO" ? "video" : "image",
      }));
      setAttachments(mapped);
    } else {
      setAttachments([]);
    }

    if (
      backendType === "PHOTO" ||
      backendType === "VIDEO" ||
      backendType === "CLIP" ||
      backendType === "CIRCLE"
    ) {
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

    // при создании нового поста круговой кроп по умолчанию пустой
    setCircleCrop(null);

    if (
      backendType === "PHOTO" ||
      backendType === "MOMENT" ||
      backendType === "CLIP" ||
      backendType === "CIRCLE"
    ) {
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
        alert("Текст поста должен содержать от 50 до 1000 символов");
        return;
      }
    }

    if (postType === "moment" || postType === "clip" || postType === "circle") {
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
        setCircleCrop(null);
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

    // ===== ОБЩАЯ ПРОВЕРКА КАТЕГОРИЙ ДЛЯ ПОСТОВ/КЛИПОВ/КРУГОВ =====

    if (selectedCategories.length === 0) {
      alert("Выберите хотя бы одну категорию поста");
      return;
    }

    // ===== Обычный пост (PHOTO) =====
    if (postType === "photo") {
      const hasVideoInPost = attachments.some((a) => a.type === "video");
      if (hasVideoInPost) {
        alert("Видео в обычных постах пока не поддерживается. Удалите видеофайлы.");
        return;
      }

      const imageFilesFromCrop = croppedFiles;
      const imageFilesFromAttachments = attachments
        .filter((a) => a.type === "image" && a.file)
        .map((a) => a.file as File);

      const imageFiles =
        imageFilesFromCrop.length > 0
          ? imageFilesFromCrop
          : imageFilesFromAttachments;

      const imageCount = imageFiles.length;

      if (imageCount === 0) {
        alert("Добавьте хотя бы одно изображение к посту");
        return;
      }

      if (imageCount > 10) {
        alert("К посту можно прикрепить не более 10 изображений");
        return;
      }

      setIsSubmitting(true);
      try {
        const imageUrls = await uploadImages(imageFiles);

        const payload = {
          type: "PHOTO" as BackendPostType,
          title: title.trim() || null,
          content,
          postCategoryIds: selectedCategories,
          images: imageUrls,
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

        await queryClient.invalidateQueries([
          "post-feed",
          "user-posts",
          userId,
        ]);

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
        setCircleCrop(null);
        setStep(1);
      } catch (error) {
        alert(
          "Ошибка при публикации: " +
            (error instanceof Error ? error.message : String(error)),
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    // ===== КЛИП (VIDEO CLIP) =====
    if (postType === "clip") {
      const filesToUpload = attachments
        .map((a) => a.file)
        .filter((f): f is File => Boolean(f));

      if (filesToUpload.length === 0) {
        alert("Добавьте видео для клипа");
        return;
      }

      if (filesToUpload.length > 1) {
        alert("Клип может содержать только одно видео");
        return;
      }

      const fileForUpload = filesToUpload[0];

      if (!fileForUpload.type.startsWith("video/")) {
        alert("Клип должен быть видеофайлом");
        return;
      }

      setIsSubmitting(true);
      try {
        // Видео уже обрезано по длительности на шаге StepClipEdit
        const mediaUrl = await uploadMomentMedia(fileForUpload);

        const payload = {
          type: "CLIP" as BackendPostType,
          title: title.trim() || null,
          content,
          postCategoryIds: selectedCategories,
          images: [] as string[],
          videoUrl: mediaUrl,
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
            "Ошибка при публикации клипа: " +
              (errorData.error ?? "Неизвестная ошибка"),
          );
          setIsSubmitting(false);
          return;
        }

        await queryClient.invalidateQueries([
          "post-feed",
          "user-posts",
          userId,
        ]);

        toast.success(isEditMode ? "Клип обновлён" : "Клип опубликован");

        router.refresh();

        if (onSuccess) onSuccess();

        setTitle("");
        setContent("");
        setAttachments([]);
        setCroppedPreviews([]);
        setCroppedFiles([]);
        setSelectedCategories([]);
        setPostType("photo");
        setCircleCrop(null);
        setStep(1);
      } catch (error) {
        alert(
          "Ошибка при публикации клипа: " +
            (error instanceof Error ? error.message : String(error)),
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    // ===== КРУГ (VIDEO CIRCLE) =====
    if (postType === "circle") {
      const filesToUpload = attachments
        .map((a) => a.file)
        .filter((f): f is File => Boolean(f));

      if (filesToUpload.length === 0) {
        alert("Добавьте видео для круга");
        return;
      }

      if (filesToUpload.length > 1) {
        alert("Круг может содержать только одно видео");
        return;
      }

      const fileForUpload = filesToUpload[0];

      if (!fileForUpload.type.startsWith("video/")) {
        alert("Круг должен быть видеофайлом");
        return;
      }

      setIsSubmitting(true);
      try {
        // Видео обрезано по времени в StepClipEdit, по кругу — в StepCircleCrop (через circleCrop)
        const mediaUrl = await uploadMomentMedia(fileForUpload);

        const payload = {
          type: "CIRCLE" as BackendPostType,
          title: title.trim() || null,
          content,
          postCategoryIds: selectedCategories,
          images: [] as string[],
          videoUrl: mediaUrl,
          circleCrop: circleCrop ?? null,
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
            "Ошибка при публикации круга: " +
              (errorData.error ?? "Неизвестная ошибка"),
          );
          setIsSubmitting(false);
          return;
        }

        await queryClient.invalidateQueries([
          "post-feed",
          "user-posts",
          userId,
        ]);

        toast.success(isEditMode ? "Круг обновлён" : "Круг опубликован");

        router.refresh();

        if (onSuccess) onSuccess();

        setTitle("");
        setContent("");
        setAttachments([]);
        setCroppedPreviews([]);
        setCroppedFiles([]);
        setSelectedCategories([]);
        setPostType("photo");
        setCircleCrop(null);
        setStep(1);
      } catch (error) {
        alert(
          "Ошибка при публикации круга: " +
            (error instanceof Error ? error.message : String(error)),
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }
  };

  function handleSelectType(type: PostEditorType) {
    setPostType(type);
    if (
      type === "photo" ||
      type === "moment" ||
      type === "clip" ||
      type === "circle"
    ) {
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
    } else if (postType === "clip") {
      setStep(3);
    } else if (postType === "circle") {
      // у круга шаг до категорий — круговой кроп
      setStep(4);
    } else if (!isEditMode) {
      setStep(1);
    }
  }

  return (
    <div>
      {!isEditMode && step === 1 && (
        <StepTypeSelect selected={postType} setSelected={handleSelectType} />
      )}

      {(postType === "photo" ||
        postType === "moment" ||
        postType === "clip" ||
        postType === "circle") &&
        step === 2 && (
          <StepUpload
            attachments={attachments as any}
            setAttachments={setAttachments as any}
            postType={postType}
            maxFiles={
              postType === "moment" || postType === "clip" || postType === "circle"
                ? 1
                : 10
            }
            autoNextOnFirst={
              postType === "moment" || postType === "clip" || postType === "circle"
            }
            hideNext={
              postType === "moment" || postType === "clip" || postType === "circle"
            }
            onNext={() => {
              // Для клипа и круга после загрузки идём на обрезку по времени (StepClipEdit)
              if (postType === "clip" || postType === "circle") {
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

      {(postType === "clip" || postType === "circle") && step === 3 && (
        <StepClipEdit
          attachments={attachments as any}
          setAttachments={setAttachments as any}
          onPrev={() => setStep(2)}
          onNext={() => {
            if (postType === "circle") {
              // после обрезки по времени — круговой кроп
              setStep(4);
            } else {
              // клип сразу к категориям
              setStep(4);
            }
          }}
        />
      )}

      {postType === "circle" && step === 4 && (
        <StepCircleCrop
          attachments={attachments as any}
          circleCrop={circleCrop}
          setCircleCrop={setCircleCrop}
          onPrev={() => setStep(3)}
          onNext={() => setStep(5)}
        />
      )}

      {((postType === "circle" && step === 5) ||
        (postType !== "circle" && step === 4)) && (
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
