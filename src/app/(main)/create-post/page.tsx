"use client";

import { useState } from "react";
import useMediaUpload, { Attachment } from "@/components/posts/editor/useMediaUpload";
import { useSubmitPostMutation } from "@/components/posts/editor/mutations";

export default function CreatePostPage() {
  const [content, setContent] = useState("");
  const [cover, setCover] = useState<Attachment | null>(null);
  const { attachments, addAttachments, removeAttachment, isUploading } = useMediaUpload();
  const submitPostMutation = useSubmitPostMutation();

  const onSubmit = async () => {
    if (submitPostMutation.isLoading) return;

    await submitPostMutation.mutateAsync({
      content,
      coverUrl: cover?.url,
      mediaUrls: attachments.filter(att => att !== cover).map(att => att.url),
    });

    // TODO: Очистка или редирект после отправки
  };

  return (
    <div className="max-w-screen-xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Создать пост</h1>

      <label className="block mb-2 font-semibold">Обложка (опционально):</label>
      <input
        type="file"
        accept="image/*"
        onChange={async (e) => {
          if (e.target.files?.[0]) {
            const file = e.target.files[0];
            await addAttachments([file]);
            const uploaded = attachments.find(att => att.file === file);
            if (uploaded) setCover(uploaded);
          }
        }}
        disabled={isUploading}
      />

      <label className="block mt-4 mb-2 font-semibold">Текст поста:</label>
      <textarea
        className="w-full border p-2 rounded"
        rows={5}
        value={content}
        onChange={e => setContent(e.target.value)}
      />

      <label className="block mt-4 mb-2 font-semibold">Галерея (фотографии):</label>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={async (e) => {
          if (e.target.files?.length) {
            await addAttachments(Array.from(e.target.files));
          }
        }}
        disabled={isUploading}
      />

      <button
        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        onClick={onSubmit}
        disabled={submitPostMutation.isLoading}
      >
        Создать
      </button>
    </div>
  );
}
