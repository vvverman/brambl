import { PostType } from "@/lib/types";

/**
 * Нормализует тип поста:
 * - "text" -> "ARTICLE"
 * - "photo" или сырой undefined с вложениями -> "PHOTO"
 * - "video" -> "VIDEO"
 * - иначе оставляет исходный enum/строку, если это один из известных типов
 */
export function normalizePostType(
  rawType: string | null | undefined,
  hasAttachments: boolean,
): PostType {
  switch (rawType) {
    case "QUOTE":
    case "ARTICLE":
    case "PHOTO":
    case "VIDEO":
    case "MOMENT":
    case "CLIP":
      return rawType;
    case "text":
      return "ARTICLE";
    case "photo":
      return "PHOTO";
    case "video":
      return "VIDEO";
    default:
      if (hasAttachments) return "PHOTO";
      return "ARTICLE";
  }
}
