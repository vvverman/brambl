import { PostType } from "@/lib/types";

/**
 * Нормализует бизнес-тип поста по полю kind из базы.
 * Сейчас есть только три варианта: POST, MOMENT, CLIP.
 */
export function normalizePostType(
  rawKind: string | null | undefined,
): PostType {
  switch (rawKind) {
    case "POST":
    case "MOMENT":
    case "CLIP":
      return rawKind;
    default:
      return "POST";
  }
}
