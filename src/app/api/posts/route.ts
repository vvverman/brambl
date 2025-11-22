import { NextResponse } from "next/server";
import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

type BackendPostType = "QUOTE" | "ARTICLE" | "PHOTO" | "VIDEO" | "MOMENT" | "CLIP";

const ALLOWED_TYPES: BackendPostType[] = [
  "QUOTE",
  "ARTICLE",
  "PHOTO",
  "VIDEO",
  "MOMENT",
  "CLIP",
];

function isValidPostType(type: string): type is BackendPostType {
  return ALLOWED_TYPES.includes(type as BackendPostType);
}

export async function POST(request: Request) {
  try {
    const { user } = await validateRequest();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { type, content, title, images, postCategoryIds } = body as {
      type?: string;
      content?: string;
      title?: string;
      images?: string[];
      postCategoryIds?: string[];
    };

    if (!type || !isValidPostType(type)) {
      return NextResponse.json({ error: "valid post type is required" }, { status: 400 });
    }

    if (!Array.isArray(postCategoryIds) || postCategoryIds.length === 0) {
      return NextResponse.json(
        { error: "postCategoryIds (category names) are required" },
        { status: 400 },
      );
    }

    const uniqueNames = Array.from(new Set(postCategoryIds.map((n) => String(n).trim()))).filter(
      (n) => n.length > 0,
    );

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
      return NextResponse.json({ error: "Invalid category names" }, { status: 400 });
    }

    const rawContent = content ?? "";
    const trimmedContent = rawContent.trim();
    const titleTrimmed = (title ?? "").trim();
    const imageList = Array.isArray(images) ? images : [];

    // Плэйн‑текст без HTML‑тегов для проверки длины статьи
    const plainFromHtml = rawContent
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const plainLength = plainFromHtml.length;

    if (type === "QUOTE") {
      const len = trimmedContent.length;
      if (len < 50 || len > 320) {
        return NextResponse.json(
          { error: "Quote content must be between 50 and 320 characters" },
          { status: 400 },
        );
      }
    }

    if (type === "ARTICLE") {
      if (!titleTrimmed) {
        return NextResponse.json(
          { error: "Title is required for article posts" },
          { status: 400 },
        );
      }
      if (plainLength < 320) {
        return NextResponse.json(
          { error: "Article content must be at least 320 characters" },
          { status: 400 },
        );
      }
    }

    if (
      (type === "VIDEO" || type === "MOMENT" || type === "CLIP") &&
      plainLength === 0
    ) {
      return NextResponse.json(
        { error: "Content is required for this post type" },
        { status: 400 },
      );
    }

    if (type === "PHOTO" && imageList.length === 0) {
      return NextResponse.json(
        { error: "At least one image is required for photo posts" },
        { status: 400 },
      );
    }

    let aspectRatio = "VERTICAL_9_16";
    if (type === "QUOTE" || type === "ARTICLE") {
      aspectRatio = "TEXT_ONLY";
    }

    const attachmentsData =
      type === "PHOTO" && imageList.length > 0
        ? {
            create: imageList.map((url) => ({
              type: "IMAGE",
              url,
            })),
          }
        : undefined;

    // Новая надсущность: определяем kind/format из старого поля type
    const kind =
      type === "MOMENT"
        ? "MOMENT"
        : type === "CLIP"
        ? "CLIP"
        : "POST";

    const format =
      type === "PHOTO"
        ? "PHOTO"
        : type === "VIDEO" || type === "MOMENT" || type === "CLIP"
        ? "VIDEO"
        : type === "ARTICLE"
        ? "ARTICLE"
        : type === "QUOTE"
        ? "QUOTE"
        : "TEXT_ONLY";

    const post = await prisma.post.create({
      data: {
        userId: user.id,
        type,          // легаси-поле, чтобы фронт не ломался
        kind,          // новая надсущность: POST / MOMENT / CLIP
        format,        // новый формат: PHOTO / VIDEO / ARTICLE / QUOTE / TEXT_ONLY
        content: rawContent,
        title: titleTrimmed || null,
        aspectRatio,
        ...(attachmentsData ? { attachments: attachmentsData } : {}),
        categories: {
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

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
