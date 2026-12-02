/**
 * Storage helpers backed by the local filesystem.
 *
 * On Render the app mounts a persistent disk at /var/data, so uploads
 * survive deploys and restarts. Set MEDIA_DIR to change the location.
 */
import fs from "fs/promises";
import path from "path";

const MEDIA_DIR = process.env.MEDIA_DIR || "/var/data/uploads";
const PUBLIC_PREFIX = "/uploads";

/** Strip anything that could escape the media directory. */
function safeKey(relKey: string): string {
  return relKey
    .replace(/\\/g, "/")
    .split("/")
    .filter(segment => segment && segment !== "." && segment !== "..")
    .join("/");
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  _contentType?: string
): Promise<{ key: string; url: string }> {
  const key = safeKey(relKey);
  const target = path.join(MEDIA_DIR, key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data);
  return { key, url: `${PUBLIC_PREFIX}/${key}` };
}

export async function storageGet(
  relKey: string,
  _expiresIn = 3600
): Promise<{ key: string; url: string }> {
  const key = safeKey(relKey);
  return { key, url: `${PUBLIC_PREFIX}/${key}` };
}

export async function storageDelete(relKey: string): Promise<void> {
  try {
    await fs.unlink(path.join(MEDIA_DIR, safeKey(relKey)));
  } catch {
    /* already gone */
  }
}

export function getMediaDir(): string {
  return MEDIA_DIR;
}

export function randomSuffix(length = 8): string {
  return Math.random().toString(36).substring(2, 2 + length);
}
