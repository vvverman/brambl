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
    const { type, content, images, postCategoryId } = body as {
      type?: string;
      content?: string;
      images?: string[];
      postCategoryId?: string;
    };

    if (!type || !isValidPostType(type)) {
      return NextResponse.json({ error: "valid post type is required" }, { status: 400 });
    }

    if (!postCategoryId) {
      return NextResponse.json(
        { error: "postCategoryId (category name) is required" },
        { status: 400 },
      );
    }

    const category = await prisma.category.findUnique({
      where: { name: postCategoryId },
    });

    if (!category) {
      return NextResponse.json({ error: "Invalid category name" }, { status: 400 });
    }

    const rawContent = content ?? "";
    const trimmedContent = rawContent.trim();
    const imageList = Array.isArray(images) ? images : [];

    if (type === "QUOTE") {
      const len = trimmedContent.length;
      if (len < 50 || len > 320) {
        return NextResponse.json(
          { error: "Quote content must be between 50 and 320 characters" },
          { status: 400 },
        );
      }
    }

    if (
      (type === "ARTICLE" ||
        type === "VIDEO" ||
        type === "MOMENT" ||
        type === "CLIP") &&
      trimmedContent.length === 0
    ) {
      return NextResponse.json(
        { error: "Content is required for this post type" },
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

    const post = await prisma.post.create({
      data: {
        userId: user.id,
        type,
        content: rawContent,
        postCategoryId: category.id,
        aspectRatio,
        ...(attachmentsData ? { attachments: attachmentsData } : {}),
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
