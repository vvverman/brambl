"use client";

import { useState, useEffect } from "react";
import StepTypeSelect from "./steps/StepTypeSelect";
import StepUpload from "./steps/StepUpload";
import StepCrop from "./steps/StepCrop";
import StepText from "./steps/StepText";
import StepCategory from "./steps/StepCategory";

type PostType = "text" | "photo" | "video";

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
  type: "image" | "video";
}

export default function PostEditorWizard() {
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
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: postType,
          content,
          images: croppedPreviews,
          postCategoryId: category,
        }),
      });
      if (!response.ok) throw new Error("Ошибка публикации");
      alert("Пост успешно опубликован");
      setContent("");
      setAttachments([]);
      setCroppedPreviews([]);
      setCategory("");
      setStep(1);
    } catch (error) {
      alert("Ошибка при публикации");
    } finally {
      setIsSubmitting(false);
    }
  };

  function handleSelectType(type: PostType) {
    setPostType(type);
    if (type === "text") setStep(3);
    else if (type === "photo") setStep(2);
    else if (type === "video") setStep(4);
  }

  function handleCropNextStep() {
    setStep(5);
  }
  function handleCropPrev() {
    setStep(2);
  }

  function handleCategoryNext() {
    handleSubmit();
  }

  function handleCategoryPrev() {
    if (postType === "photo") setStep(3);
    else setStep(3);
  }

  return (
    <div>
      {step === 1 && (
        <StepTypeSelect selected={postType} setSelected={handleSelectType} />
      )}
      {postType === "photo" && step === 2 && (
        <StepUpload
          attachments={attachments}
          setAttachments={setAttachments}
          onNext={() => setStep(3)}
          onPrev={() => setStep(1)}
        />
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
      {(postType === "text" && step === 3) || (postType === "photo" && step === 4) ? (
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
      ) : (
        postType === "text" && step === 3 && (
          <StepText
            content={content}
            setContent={setContent}
            onSubmit={() => setStep(step + 1)}
            isSubmitting={isSubmitting}
          />
        )
      )}
      {postType === "video" && step === 4 && (
        <div>
          <p>Видео-загрузка и просмотр (делать отдельно)</p>
        </div>
      )}
    </div>
  );
}
