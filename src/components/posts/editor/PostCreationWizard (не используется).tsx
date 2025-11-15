"use client";

import { useState } from "react";
import PostEditor from "./PostEditor";
import useMediaUpload, { Attachment } from "./useMediaUpload";

export default function PostCreationWizard() {
  const [step, setStep] = useState(1);
  const { attachments, addAttachments, removeAttachment, isUploading } = useMediaUpload();

  const cover = attachments.find((att) => att.url);

  const [content, setContent] = useState("");

  return (
    <div className="flex h-full">
      <div className="w-1/2 p-4 border-r flex flex-col">
        {step === 1 && (
          <>
            <h2 className="text-lg font-semibold mb-4">Шаг 1: Добавить обложку</h2>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={(e) => {
                if (e.target.files) {
                  addAttachments(Array.from(e.target.files));
                }
              }}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              {attachments.map((attachment: Attachment) => (
                <div key={attachment.preview} className="relative w-32 h-32">
                  <img
                    src={attachment.preview}
                    alt="Cover preview"
                    className="w-full h-full rounded-lg object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.opacity = "0.5";
                    }}
                  />
                  <button
                    onClick={() => removeAttachment(attachment.file)}
                    className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 hover:bg-destructive/90"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-lg font-semibold mb-4">Шаг 2: Контент (текст и фото)</h2>
            <PostEditor onSuccess={() => {}} />
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-lg font-semibold mb-4">Шаг 3: Опубликовать</h2>
            <button
              className="mt-auto rounded bg-accent px-4 py-2 text-white"
              onClick={() => alert("Опубликовано!")}
            >
              Опубликовать пост
            </button>
          </>
        )}

        <div className="mt-auto flex justify-between gap-4">
          <button
            disabled={step === 1}
            className="rounded border border-gray-300 px-4 py-2 disabled:opacity-50"
            onClick={() => setStep((s) => s - 1)}
          >
            Назад
          </button>
          <button
            disabled={step === 3}
            className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            onClick={() => setStep((s) => s + 1)}
          >
            Далее
          </button>
        </div>
      </div>

      <div className="w-1/2 p-4">
        <h3 className="text-lg font-semibold mb-4">Превью поста</h3>
        {cover ? (
          <img src={cover.preview} alt="Cover preview" className="w-full h-auto rounded-lg mb-4" />
        ) : (
          <div className="mb-4 rounded-lg border border-dashed border-gray-400 p-10 text-center text-gray-400">
            Нет обложки
          </div>
        )}
        <div className="whitespace-pre-wrap border p-4 rounded bg-gray-100 min-h-[150px]">
          Текст поста пока не отображается
        </div>
      </div>
    </div>
  );
}
