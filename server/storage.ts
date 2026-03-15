/**
 * Storage helpers using Cloudflare R2 (AWS S3-compatible API)
 * Credentials are injected via environment variables.
 */
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const BUCKET_NAME = process.env.R2_BUCKET_NAME ?? "pixel-bloom-media";
const PUBLIC_URL = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

function getS3Client(): S3Client {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2 credentials missing: set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY"
    );
  }

  return new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType?: string
): Promise<{ key: string; url: string }> {
  const client = getS3Client();

  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: relKey,
      Body: data,
      ContentType: contentType ?? "application/octet-stream",
    })
  );

  const url = PUBLIC_URL
    ? `${PUBLIC_URL}/${relKey}`
    : `https://${BUCKET_NAME}.r2.dev/${relKey}`;

  return { key: relKey, url };
}

export async function storageGet(
  relKey: string,
  expiresIn = 3600
): Promise<{ key: string; url: string }> {
  if (PUBLIC_URL) {
    return { key: relKey, url: `${PUBLIC_URL}/${relKey}` };
  }

  const client = getS3Client();
  const url = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: BUCKET_NAME, Key: relKey }),
    { expiresIn }
  );
  return { key: relKey, url };
}

export function randomSuffix(length = 8): string {
  return Math.random().toString(36).substring(2, 2 + length);
}
