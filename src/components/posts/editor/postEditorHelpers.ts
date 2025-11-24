export type PostEditorType = "photo" | "moment" | "clip" | "circle";

export type BackendPostType =
  | "PHOTO"
  | "VIDEO"
  | "MOMENT"
  | "CLIP"
  | "CIRCLE";

export function mapPostType(type: PostEditorType): BackendPostType {
  switch (type) {
    case "photo":
      return "PHOTO";
    case "moment":
      return "MOMENT";
    case "clip":
      return "CLIP";
    case "circle":
      return "CIRCLE";
  }
}

export function mapBackendTypeToEditorType(type: BackendPostType): PostEditorType {
  switch (type) {
    case "PHOTO":
    case "VIDEO":
      return "photo"; // в редакторе это просто «пост»
    case "MOMENT":
      return "moment";
    case "CLIP":
      return "clip";
    case "CIRCLE":
      return "circle";
  }
}

export async function uploadImages(files: File[]): Promise<string[]> {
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

/**
 * Прямая загрузка видео в VK Cloud/S3:
 * 1) просим бекенд выдать пресайн-URL и публичный URL
 * 2) делаем PUT файла прямо в бакет
 * На бекенд уходит только маленький JSON-запрос, само видео идёт сразу в хранилище [web:509][web:531].
 */
async function uploadMediaDirectToVkCloud(file: File): Promise<string> {
  // 1. Получаем пресайн-URL
  const presignRes = await fetch("/api/uploads/media-presign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileType: file.type,
      fileName: file.name,
    }),
  });

  if (!presignRes.ok) {
    const data = await presignRes.json().catch(() => ({}));
    throw new Error(data.error || "Не удалось получить URL для загрузки медиа");
  }

  const presignData = (await presignRes.json()) as {
    uploadUrl: string;
    publicUrl: string;
    method?: string;
    headers?: Record<string, string>;
  };

  const { uploadUrl, publicUrl, headers } = presignData;
  if (!uploadUrl || !publicUrl) {
    throw new Error("Сервер не вернул корректные данные для загрузки медиа");
  }

  // 2. Заливаем файл напрямую в VK Cloud/S3
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      ...(headers || {}),
    },
  });

  if (!uploadRes.ok) {
    throw new Error("Не удалось загрузить медиа в хранилище");
  }

  return publicUrl;
}

export async function uploadMomentMedia(file: File): Promise<string> {
  return uploadMediaDirectToVkCloud(file);
}

export async function uploadPostVideo(file: File): Promise<string> {
  return uploadMediaDirectToVkCloud(file);
}

export function getVideoDurationMs(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      if (!video.duration || !Number.isFinite(video.duration)) {
        reject(new Error("Не удалось получить длительность видео"));
        return;
      }
      const ms = Math.round(video.duration * 1000);
      resolve(ms);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Ошибка загрузки видео для определения длительности"));
    };

    video.src = url;
  });
}
