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
      {postType === "photo" && step === 5 && (
        <StepText
          content={content}
          setContent={setContent}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}
