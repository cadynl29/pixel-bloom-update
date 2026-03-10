import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { storagePut } from '../storage';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';
import { nanoid } from 'nanoid';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

// Whitelist of allowed MIME types for image uploads
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

// Whitelist of allowed file extensions
const ALLOWED_EXTENSIONS = new Set([
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg',
]);

// Max file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const uploadRouter = router({
  uploadBase64: publicProcedure
    .input(z.object({
      data: z.string().max(15_000_000), // ~10MB in base64
      filename: z.string().max(256),
      contentType: z.string().max(128),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);

      // Validate MIME type
      if (!ALLOWED_MIME_TYPES.has(input.contentType)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `File type "${input.contentType}" is not allowed. Allowed types: JPEG, PNG, WebP, GIF, AVIF, SVG.`,
        });
      }

      // Validate file extension
      const ext = input.filename.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `File extension ".${ext}" is not allowed. Allowed: ${Array.from(ALLOWED_EXTENSIONS).join(', ')}.`,
        });
      }

      // Decode and validate file size
      const buffer = Buffer.from(input.data, 'base64');
      if (buffer.length > MAX_FILE_SIZE) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `File size exceeds the 10MB limit. Your file is ${(buffer.length / (1024 * 1024)).toFixed(1)}MB.`,
        });
      }

      // Validate image magic bytes for non-SVG files
      if (input.contentType !== 'image/svg+xml') {
        const isValidImage = validateImageMagicBytes(buffer, input.contentType);
        if (!isValidImage) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'File content does not match the declared file type.',
          });
        }
      }

      // Generate safe filename with random ID (prevents enumeration)
      const safeExt = ext.replace(/[^a-z0-9]/g, '');
      const key = `uploads/${nanoid(16)}.${safeExt}`;
      const { url } = await storagePut(key, buffer, input.contentType);
      return { url, key };
    }),
});

function validateImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
    case 'image/png':
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
    case 'image/gif':
      return buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46;
    case 'image/webp':
      return buffer.length >= 12 &&
        buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
        buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50;
    case 'image/avif':
      // AVIF files start with ftyp box
      return buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp';
    default:
      return true;
  }
}
