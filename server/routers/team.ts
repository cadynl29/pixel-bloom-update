import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, team, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const teamRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(team).where(eq(team.active, true)).orderBy(asc(team.sortOrder));
  }),

  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(team).orderBy(asc(team.sortOrder));
  }),

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      bio: z.string().optional(),
      photo: z.string().optional(),
      linkedin: z.string().optional(),
      twitter: z.string().optional(),
      sortOrder: z.number().default(0),
      active: z.boolean().default(true),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(team).values(input);
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      role: z.string().min(1).optional(),
      bio: z.string().optional(),
      photo: z.string().optional(),
      linkedin: z.string().optional(),
      twitter: z.string().optional(),
      sortOrder: z.number().optional(),
      active: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, ...data } = input;
      await db.update(team).set(data).where(eq(team.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(team).where(eq(team.id, input.id));
      return { success: true };
    }),
});
