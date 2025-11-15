"use client";

import { useState } from "react";
import StepTypeSelect from "./steps/StepTypeSelect";
import StepUpload from "./steps/StepUpload";
import StepCrop from "./steps/StepCrop";
import StepText from "./steps/StepText";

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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      alert("Публикация поста");
    } catch (e) {
      alert("Ошибка при публикации");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Логика переходов по шагам в зависимости от выбранного postType
  function nextStep() {
    if (postType === "text") {
      setStep(3);
    } else if (postType === "photo") {
      if (step === 1) setStep(2);
      else if (step === 2) setStep(3);
    } else if (postType === "video") {
      if (step === 1) setStep(4);
    }
  }
  function prevStep() {
    if (postType === "photo") {
      if (step === 3) setStep(2);
      else if (step === 2) setStep(1);
    } else {
      setStep(1);
    }
  }

  function handleSelectType(type: PostType) {
    setPostType(type);
    if (type === "text") setStep(3);
    else if (type === "photo") setStep(2);
    else if (type === "video") setStep(4);
  }

  return (
    <div>
      {step === 1 && (
        <StepTypeSelect selected={postType} setSelected={handleSelectType} />
      )}
      {postType === "photo" && step === 2 && (
        <StepUpload attachments={attachments} setAttachments={setAttachments} />
      )}
      {postType === "photo" && step === 3 && (
        <StepCrop
          attachments={attachments}
          croppedPreviews={croppedPreviews}
          setCroppedPreviews={setCroppedPreviews}
        />
      )}
      {postType === "text" && step === 3 && (
        <StepText
          content={content}
          setContent={setContent}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
      {postType === "video" && step === 4 && (
        <div>
          <p>Видео-загрузка и просмотр (делать отдельно)</p>
        </div>
      )}
      {/* Управляющие кнопки скрываем на первом шаге выбора */}
      {(step !== 1) && (
        <div className="flex justify-between mt-4 gap-4">
          <button
            disabled={step === 1}
            className="btn btn-secondary"
            onClick={prevStep}
          >
            Назад
          </button>
          <button
            disabled={
              (postType === "photo" && step === 3) ||
              (postType === "text" && step === 3) ||
              (postType === "video" && step === 4)
            }
            className="btn btn-primary"
            onClick={nextStep}
          >
            Далее
          </button>
        </div>
      )}
    </div>
  );
}
