import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, adminUsers, eq } from '../db';
import { SignJWT, jwtVerify } from 'jose';
import { TRPCError } from '@trpc/server';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'pixel-bloom-secret');

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { id: number; username: string; role: string };
  } catch {
    return null;
  }
}

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return payload;
}

export const adminAuthRouter = router({
  login: publicProcedure
    .input(z.object({
      username: z.string().min(1).max(128),
      password: z.string().min(1).max(256),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const admins = await db.select().from(adminUsers)
        .where(eq(adminUsers.username, input.username))
        .limit(1);

      const admin = admins[0];
      // Use constant-time comparison to prevent timing attacks
      if (!admin || !admin.active) {
        // Still hash to prevent timing-based user enumeration
        await bcrypt.hash('dummy', 10);
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      const valid = await bcrypt.compare(input.password, admin.password);
      if (!valid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      // Reduced token expiry from 7d to 24h
      const token = await new SignJWT({ id: admin.id, username: admin.username, role: admin.role })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('24h')
        .sign(JWT_SECRET);

      return { token, user: { id: admin.id, username: admin.username, role: admin.role } };
    }),

  me: publicProcedure
    .query(async ({ ctx }) => {
      const authHeader = ctx.req.headers.authorization;
      if (!authHeader?.startsWith('Bearer ')) return null;

      const token = authHeader.slice(7);
      const payload = await verifyAdminToken(token);
      if (!payload) return null;

      const db = await getDb();
      if (!db) return null;

      const admins = await db.select().from(adminUsers)
        .where(eq(adminUsers.id, payload.id))
        .limit(1);

      const admin = admins[0];
      if (!admin || !admin.active) return null;

      return { id: admin.id, username: admin.username, role: admin.role };
    }),

  // Change password (requires current admin auth)
  changePassword: publicProcedure
    .input(z.object({
      currentPassword: z.string().min(1).max(256),
      newPassword: z.string().min(8).max(256),
    }))
    .mutation(async ({ input, ctx }) => {
      const adminPayload = await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const admins = await db.select().from(adminUsers)
        .where(eq(adminUsers.id, adminPayload.id))
        .limit(1);

      const admin = admins[0];
      if (!admin) throw new TRPCError({ code: 'NOT_FOUND', message: 'Admin not found' });

      const valid = await bcrypt.compare(input.currentPassword, admin.password);
      if (!valid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Current password is incorrect' });
      }

      const hashedPassword = await bcrypt.hash(input.newPassword, 12);
      await db.update(adminUsers)
        .set({ password: hashedPassword })
        .where(eq(adminUsers.id, adminPayload.id));

      return { success: true, message: 'Password changed successfully' };
    }),
});
