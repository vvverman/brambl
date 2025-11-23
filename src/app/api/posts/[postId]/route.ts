import { NextResponse } from "next/server";
import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

type BackendPostType = "PHOTO" | "MOMENT" | "CLIP" | "CIRCLE";

const ALLOWED_TYPES: BackendPostType[] = ["PHOTO", "MOMENT", "CLIP", "CIRCLE"];

function isValidPostType(type: string): type is BackendPostType {
  return ALLOWED_TYPES.includes(type as BackendPostType);
}

type CircleCrop = {
  x: number;
  y: number;
  scale: number;
};

function isValidCircleCrop(value: unknown): value is CircleCrop {
  if (!value || typeof value !== "object") return false;
  const v = value as any;
  return (
    typeof v.x === "number" &&
    Number.isFinite(v.x) &&
    typeof v.y === "number" &&
    Number.isFinite(v.y) &&
    typeof v.scale === "number" &&
    Number.isFinite(v.scale) &&
    v.scale > 0
  );
}

interface PatchContext {
  params: { postId: string };
}

export async function PATCH(request: Request, { params }: PatchContext) {
  try {
    const { user } = await validateRequest();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = params;
    if (!postId) {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    const existing = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (existing.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      type,
      content,
      title,
      images,
      postCategoryIds,
      videoUrl,
      circleCrop,
    } = body as {
      type?: string;
      content?: string;
      title?: string;
      images?: string[];
      postCategoryIds?: string[];
      videoUrl?: string | null;
      circleCrop?: CircleCrop | null;
    };

    if (!type || !isValidPostType(type)) {
      return NextResponse.json(
        { error: "valid post type is required" },
        { status: 400 },
      );
    }

    if (!Array.isArray(postCategoryIds) || postCategoryIds.length === 0) {
      return NextResponse.json(
        { error: "postCategoryIds (category names) are required" },
        { status: 400 },
      );
    }

    const uniqueNames = Array.from(
      new Set(postCategoryIds.map((n) => String(n).trim())),
    ).filter((n) => n.length > 0);

    if (uniqueNames.length === 0) {
      return NextResponse.json(
        { error: "At least one non-empty category name is required" },
        { status: 400 },
      );
    }

    if (uniqueNames.length > 3) {
      return NextResponse.json(
        { error: "No more than 3 categories are allowed" },
        { status: 400 },
      );
    }

    const categories = await prisma.category.findMany({
      where: { name: { in: uniqueNames } },
    });

    if (categories.length === 0) {
      return NextResponse.json(
        { error: "Invalid category names" },
        { status: 400 },
      );
    }

    const rawContent = content ?? "";
    const trimmedContent = rawContent.trim();
    const titleTrimmed = (title ?? "").trim();
    const imageList = Array.isArray(images) ? images : [];

    const plainFromHtml = rawContent
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const plainLength = plainFromHtml.length;

    // Текст обязателен для моментов, клипов и кругов
    if (
      (type === "MOMENT" || type === "CLIP" || type === "CIRCLE") &&
      plainLength === 0
    ) {
      return NextResponse.json(
        { error: "Content is required for this post type" },
        { status: 400 },
      );
    }

    // Фото-пост: хотя бы одна картинка, не более 10
    if (type === "PHOTO") {
      if (imageList.length === 0) {
        return NextResponse.json(
          { error: "At least one image is required for photo posts" },
          { status: 400 },
        );
      }
      if (imageList.length > 10) {
        return NextResponse.json(
          { error: "No more than 10 images are allowed for photo posts" },
          { status: 400 },
        );
      }
    }

    // Клип и круг: одно видео
    if (type === "CLIP" || type === "CIRCLE") {
      if (!videoUrl || typeof videoUrl !== "string") {
        return NextResponse.json(
          { error: "videoUrl is required for clip and circle posts" },
          { status: 400 },
        );
      }
    }

    // circleCrop имеет смысл только для CIRCLE
    let circleCropData: CircleCrop | null = null;
    if (type === "CIRCLE") {
      if (circleCrop != null) {
        if (!isValidCircleCrop(circleCrop)) {
          return NextResponse.json(
            { error: "Invalid circleCrop payload" },
            { status: 400 },
          );
        }
        circleCropData = circleCrop;
      }
    } else {
      circleCropData = null;
    }

    let aspectRatio = "VERTICAL_9_16";

    let attachmentsData:
      | {
          create: {
            type: "IMAGE" | "VIDEO";
            url: string;
          }[];
        }
      | undefined;

    if (type === "PHOTO" && imageList.length > 0) {
      attachmentsData = {
        create: imageList.map((url) => ({
          type: "IMAGE" as const,
          url,
        })),
      };
    } else if ((type === "CLIP" || type === "CIRCLE") && videoUrl) {
      attachmentsData = {
        create: [
          {
            type: "VIDEO" as const,
            url: videoUrl,
          },
        ],
      };
    }

    const kind =
      type === "MOMENT"
        ? "MOMENT"
        : type === "CLIP"
        ? "CLIP"
        : type === "CIRCLE"
        ? "CIRCLE"
        : "POST";

    const format = type === "PHOTO" ? "PHOTO" : "VIDEO";

    // Полностью очищаем старые вложения и связи с категориями
    await prisma.media.deleteMany({
      where: { postId },
    });

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        type,      // легаси-поле
        kind,      // POST / MOMENT / CLIP / CIRCLE
        format,    // PHOTO / VIDEO
        content: rawContent,
        title: titleTrimmed || null,
        aspectRatio,
        circleCrop: circleCropData,
        ...(attachmentsData ? { attachments: attachmentsData } : {}),
        categories: {
          deleteMany: {},
          create: categories.map((category) => ({
            category: {
              connect: { id: category.id },
            },
          })),
        },
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
