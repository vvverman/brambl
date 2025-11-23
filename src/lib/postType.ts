import { PostType } from "@/lib/types";

/**
 * Нормализует бизнес-тип поста по полю kind из базы.
 * Варианты: POST, MOMENT, CLIP, CIRCLE.
 */
export function normalizePostType(
  rawKind: string | null | undefined,
): PostType {
  switch (rawKind) {
    case "POST":
    case "MOMENT":
    case "CLIP":
    case "CIRCLE":
      return rawKind;
    default:
      return "POST";
  }
}
