import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "@/lib/s3";
import { validateRequest } from "@/auth";

const BUCKET_NAME =
  process.env.VK_CLOUD_BUCKET_NAME || process.env.S3_BUCKET_NAME;

if (!BUCKET_NAME) {
  throw new Error("VK_CLOUD_BUCKET_NAME or S3_BUCKET_NAME env variable is required");
}

function generateKey(userId: string, index: number, fileType: string, originalName?: string) {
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

    const formData = await request.formData();
    const files = formData.getAll("files").filter((f) => f instanceof File) as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const uploadedUrls: string[] = [];
    const endpointHost = process.env.VK_CLOUD_ENDPOINT || "hb.vkcs.cloud";

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];

      if (
        !file.type.startsWith("image/") &&
        !file.type.startsWith("video/")
      ) {
        continue;
      }

      const arrayBuffer = await file.arrayBuffer();
      const key = generateKey(user.id, i, file.type, file.name);

      await s3Client.send(
        new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
          Body: Buffer.from(arrayBuffer),
          ContentType: file.type || "application/octet-stream",
          ACL: "public-read",
        }),
      );

      const publicUrl = `https://${BUCKET_NAME}.${endpointHost}/${key}`;
      uploadedUrls.push(publicUrl);
    }

    if (uploadedUrls.length === 0) {
      return NextResponse.json(
        { error: "No valid media files uploaded" },
        { status: 400 },
      );
    }

    return NextResponse.json({ urls: uploadedUrls });
  } catch (error) {
    console.error("Media upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload media" },
      { status: 500 },
    );
  }
}
