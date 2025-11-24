import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.S3_REGION || 'ru-central1',
  endpoint: `https://${process.env.VK_CLOUD_ENDPOINT || 'hb.vkcs.cloud'}`,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: false,
  // Важно для VK Object Storage: не навязываем x-amz-sdk-checksum-algorithm / x-amz-checksum-*
  // иначе presigned PUT может падать с 400 у S3-совместимых провайдеров. [web:733][web:739]
  requestChecksumCalculation: 'WHEN_REQUIRED',
});
