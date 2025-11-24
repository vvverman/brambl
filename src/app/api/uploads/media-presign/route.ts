import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "@/lib/s3";
import { validateRequest } from "@/auth";

const BUCKET_NAME =
  process.env.VK_CLOUD_BUCKET_NAME || process.env.S3_BUCKET_NAME;

if (!BUCKET_NAME) {
  throw new Error("VK_CLOUD_BUCKET_NAME or S3_BUCKET_NAME env variable is required");
}

const ENDPOINT_HOST = process.env.VK_CLOUD_ENDPOINT || "hb.vkcs.cloud";

function generateKey(
  userId: string,
  index: number,
  fileType: string,
  originalName?: string,
) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 10);

  let ext = "";
  if (originalName && originalName.includes(".")) {
    ext = originalName.split(".").pop() || "";
  }
  if (!ext) {
    const mimeExt = fileType.split("/")[1];
    if (mimeExt) {
      ext = mimeExt;
    }
  }
  if (!ext) {
    ext = "bin";
  }

  return `moments/${userId}/${timestamp}-${index}-${random}.${ext}`;
}

export async function POST(request: Request) {
  try {
    const { user } = await validateRequest();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const { fileType, fileName } = body as {
      fileType?: string;
      fileName?: string;
    };

    if (!fileType || typeof fileType !== "string") {
      return NextResponse.json(
        { error: "fileType is required" },
        { status: 400 },
      );
    }

    if (
      !fileType.startsWith("image/") &&
      !fileType.startsWith("video/")
    ) {
      return NextResponse.json(
        { error: "Only image/* and video/* types are allowed" },
        { status: 400 },
      );
    }

    const key = generateKey(user.id, 0, fileType, fileName);

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: fileType || "application/octet-stream",
      ACL: "public-read",
    });

    const uploadUrl = await getSignedUrl(s3Client, command, {
      // 5 минут на загрузку файла
      expiresIn: 60 * 5,
    });

    const publicUrl = `https://${BUCKET_NAME}.${ENDPOINT_HOST}/${key}`;

    return NextResponse.json({
      uploadUrl,
      publicUrl,
      method: "PUT",
      headers: {
        "Content-Type": fileType || "application/octet-stream",
      },
    });
  } catch (error) {
    console.error("Media presign error:", error);
    return NextResponse.json(
      { error: "Failed to create media presign url" },
      { status: 500 },
    );
  }
}
