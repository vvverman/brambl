import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { validateRequest } from '@/auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { S3Client } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  // VK Cloud S3-совместимое хранилище
  region: 'ru-central1',
  endpoint: 'https://hb.vkcs.cloud',
  credentials: {
    // Берём те же ключи, что и для остальных загрузок
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.VK_CLOUD_BUCKET_NAME!;

export async function POST(req: NextRequest) {
  const { user } = await validateRequest();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const fileExtension = file.name.split('.').pop() || 'jpg';
    const key = `avatars/${user.id}.${fileExtension}`;

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type || 'image/jpeg',
      ACL: 'public-read',
    };

    await s3.send(new PutObjectCommand(params));

    const publicUrl = `https://${BUCKET_NAME}.hb.vkcs.cloud/${key}`;

    await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: publicUrl },
    });

    return NextResponse.json({ avatarUrl: publicUrl });
  } catch (error: any) {
    console.error('Avatar upload error:', error);
    return NextResponse.json(
      {
        error: 'Upload failed',
        details: error?.message ?? String(error),
      },
      { status: 500 },
    );
  }
}
