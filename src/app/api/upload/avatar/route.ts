import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { S3Client } from '@aws-sdk/client-s3';
import { getAuthOptions } from '@/lib/auth';

const s3 = new S3Client({
  region: process.env.VK_CLOUD_REGION || 'ru-central1',
  endpoint: `https://${process.env.VK_CLOUD_ENDPOINT}`,
  credentials: {
    accessKeyId: process.env.VK_CLOUD_ACCESS_KEY_ID!,
    secretAccessKey: process.env.VK_CLOUD_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.VK_CLOUD_BUCKET_NAME!;

export async function POST(req: NextRequest) {
  const session = await getServerSession(getAuthOptions());

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const fileExtension = file.name.split('.').pop() || 'jpg';
    const key = `avatars/${session.user.id}.${fileExtension}`;

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type || 'image/jpeg',
      ACL: 'public-read',
    };

    await s3.send(new PutObjectCommand(params));

    const publicUrl = `https://${BUCKET_NAME}.${process.env.VK_CLOUD_ENDPOINT}/${key}`;

    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatarUrl: publicUrl },
    });

    return NextResponse.json({ avatarUrl: publicUrl });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
