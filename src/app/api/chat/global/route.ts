import { NextRequest, NextResponse } from 'next/server';
import { validateRequest } from '@/auth';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const messages = await prisma.globalMessage.findMany({
    select: { id: true, content: true, user: { select: { displayName: true, username: true, avatarUrl: true, id: true } }, createdAt: true },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  return NextResponse.json(messages);
}

export async function POST(request: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { content } = await request.json();
  if (!content || content.length > 500) return NextResponse.json({ error: 'Invalid content' }, { status: 400 });

  const message = await prisma.globalMessage.create({
    data: { content, userId: user.id },
    include: { user: { select: { displayName: true, username: true, avatarUrl: true, id: true } } },
  });
  return NextResponse.json(message);
}
