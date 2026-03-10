import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, audioTracks, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const audioTracksRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(audioTracks)
      .where(eq(audioTracks.isActive, true))
      .orderBy(asc(audioTracks.sortOrder));
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(audioTracks)
        .where(eq(audioTracks.id, input.id)).limit(1);
      return result[0] || null;
    }),

  incrementPlayCount: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      const track = await db.select().from(audioTracks)
        .where(eq(audioTracks.id, input.id)).limit(1);
      if (track[0]) {
        await db.update(audioTracks)
          .set({ playCount: (track[0].playCount || 0) + 1 })
          .where(eq(audioTracks.id, input.id));
      }
      return { success: true };
    }),

  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(audioTracks).orderBy(asc(audioTracks.sortOrder));
  }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      artist: z.string().min(1),
      album: z.string().optional(),
      duration: z.number().optional(),
      audioUrl: z.string(),
      coverImage: z.string().optional(),
      genre: z.string().optional(),
      releaseYear: z.number().optional(),
      description: z.string().optional(),
      sortOrder: z.number().default(0),
      isActive: z.boolean().default(true),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(audioTracks).values(input);
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1),
      artist: z.string().min(1),
      album: z.string().optional(),
      duration: z.number().optional(),
      audioUrl: z.string(),
      coverImage: z.string().optional(),
      genre: z.string().optional(),
      releaseYear: z.number().optional(),
      description: z.string().optional(),
      sortOrder: z.number(),
      isActive: z.boolean(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, ...data } = input;
      await db.update(audioTracks).set(data).where(eq(audioTracks.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(audioTracks).where(eq(audioTracks.id, input.id));
      return { success: true };
    }),
});
