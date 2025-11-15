"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { submitPost } from "./actions";
import StepUpload from "./steps/StepUpload";
import StepCrop from "./steps/StepCrop";
import StepText from "./steps/StepText";

interface FileWithPreview {
  id: string;
  file: File;
  preview: string;
}

export default function PostEditorWizard() {
  const [step, setStep] = useState(1);
  const [attachments, setAttachments] = useState<FileWithPreview[]>([]);
  const [croppedPreviews, setCroppedPreviews] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await submitPost({ content, mediaUrls: attachments.map(a => a.preview), coverUrl: croppedPreviews[0], theme: "Разное" });
      queryClient.invalidateQueries(["post-feed", "for-you"]);
      alert("Пост опубликован");
    } catch (e) {
      alert("Ошибка при публикации");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {step === 1 && (
        <StepUpload attachments={attachments} setAttachments={setAttachments} />
      )}
      {step === 2 && (
        <StepCrop
          attachments={attachments}
          croppedPreviews={croppedPreviews}
          setCroppedPreviews={setCroppedPreviews}
        />
      )}
      {step === 3 && (
        <StepText content={content} setContent={setContent} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      )}
      <div className="flex justify-between mt-4 gap-4">
        <button
          disabled={step === 1}
          className="btn btn-secondary"
          onClick={() => setStep((s) => s - 1)}
        >
          Назад
        </button>
        <button
          disabled={step === 3}
          className="btn btn-primary"
          onClick={() => setStep((s) => s + 1)}
        >
          Далее
        </button>
      </div>
    </div>
  );
}
