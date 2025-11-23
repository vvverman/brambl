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

async function uploadMediaToVkCloud(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("files", file);

  const res = await fetch("/api/uploads/media", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Не удалось загрузить медиа");
  }

  const data = (await res.json()) as { urls?: string[] };
  const url = data.urls?.[0];
  if (!url) {
    throw new Error("Сервер не вернул URL медиа");
  }
  return url;
}

export async function uploadMomentMedia(file: File): Promise<string> {
  return uploadMediaToVkCloud(file);
}

export async function uploadPostVideo(file: File): Promise<string> {
  return uploadMediaToVkCloud(file);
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
