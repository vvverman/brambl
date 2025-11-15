import { NextResponse } from "next/server";
import { validateRequest } from "@/auth";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { user } = await validateRequest();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { type, content, images, postCategoryId } = body;

    // Проверяем, что выбранная категория передана
    if (!postCategoryId) {
      return NextResponse.json({ error: "postCategoryId is required" }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        userId: user.id,
        type,
        content,
        images,
        postCategoryId,
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
