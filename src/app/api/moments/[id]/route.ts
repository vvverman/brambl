import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateRequest } from "@/auth";

type Params = {
  params: {
    id: string;
  };
};

// POST /api/moments/[id]/view
export async function POST(req: NextRequest, { params }: Params) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const momentId = params.id;

    const moment = await prisma.moment.findUnique({
      where: { id: momentId },
      select: { id: true },
    });

    if (!moment) {
      return NextResponse.json(
        { error: "Moment not found" },
        { status: 404 },
      );
    }

    await prisma.momentView.upsert({
      where: {
        userId_momentId: {
          userId: user.id,
          momentId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        momentId,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/moments/[id]/view error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error while marking view";
    return NextResponse.json(
      { error: `Failed to mark moment view: ${message}` },
      { status: 500 },
    );
  }
}
