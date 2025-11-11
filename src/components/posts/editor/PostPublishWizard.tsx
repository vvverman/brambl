"use client";

import React, { useState } from "react";
import PostEditor from "./PostEditor";

export default function PostPublishWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [cover, setCover] = useState<File | null>(null);
  const [postContent, setPostContent] = useState<{ text: string; mediaUrls: string[] }>({ text: "", mediaUrls: [] });

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  async function uploadCover(): Promise<string | null> {
    if (!cover) return null;
    const formData = new FormData();
    formData.append("file", cover);
    try {
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await response.json();
      return data.url || null;
    } catch {
      return null;
    }
  }

  const handlePostSuccess = () => {
    onClose();
    setStep(1);
    setCover(null);
    setPostContent({ text: "", mediaUrls: [] });
  };

  return (
    <div className="flex flex-col w-full h-full p-6">
      {step === 1 && (
        <div className="flex flex-col items-center justify-center flex-grow">
          <h2 className="text-xl font-semibold mb-4">Добавьте обложку</h2>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCover(e.target.files ? e.target.files[0] : null)}
          />
          <div className="mt-4 flex gap-4">
            <button onClick={nextStep} className="btn">Пропустить</button>
            <button onClick={nextStep} className="btn" disabled={!cover}>Далее</button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col flex-grow">
          <PostEditor
            onSuccess={handlePostSuccess}
            onChange={(content) => setPostContent(content)}
          />
          <div className="mt-4 flex justify-between">
            <button onClick={prevStep} className="btn">Назад</button>
            <button onClick={nextStep} className="btn">Далее</button>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="flex flex-col items-center justify-center flex-grow p-5">
          <h2 className="text-xl font-semibold mb-4">Готовы опубликовать пост?</h2>
          <div className="mt-4 flex gap-4">
            <button onClick={prevStep} className="btn">Назад</button>
            <button
              onClick={() => {
                uploadCover().then(url => { 
                  // здесь логика публикации с postContent и url обложки
                  handlePostSuccess();
                });
              }}
              className="btn btn-primary"
            >
              Выложить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
