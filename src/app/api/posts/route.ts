import { NextResponse } from "next/server";
import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { user } = await validateRequest();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { type, content, images, postCategoryId } = body;

    if (!type) {
      return NextResponse.json({ error: "post type is required" }, { status: 400 });
    }
    if (!postCategoryId) {
      return NextResponse.json({ error: "postCategoryId (category name) is required" }, { status: 400 });
    }

    // Ищем категорию по названию (postCategoryId содержит название)
    const category = await prisma.category.findUnique({
      where: { name: postCategoryId },
    });

    if (!category) {
      return NextResponse.json({ error: "Invalid category name" }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        userId: user.id,
        type,
        content,
        postCategoryId: category.id, // Здесь используем id найденной категории
        attachments: {
          create: images.map((url: string) => ({
            type: "IMAGE",
            url,
          })),
        },
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
