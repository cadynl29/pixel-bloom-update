import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, testimonials, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const testimonialsRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(testimonials).where(eq(testimonials.active, true)).orderBy(asc(testimonials.sortOrder));
  }),

  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(testimonials).orderBy(asc(testimonials.sortOrder));
  }),

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      role: z.string().optional(),
      company: z.string().optional(),
      content: z.string().min(1),
      rating: z.number().min(1).max(5).default(5),
      photo: z.string().optional(),
      project: z.string().optional(),
      active: z.boolean().default(true),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(testimonials).values(input);
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      role: z.string().optional(),
      company: z.string().optional(),
      content: z.string().min(1).optional(),
      rating: z.number().min(1).max(5).optional(),
      photo: z.string().optional(),
      project: z.string().optional(),
      active: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, ...data } = input;
      await db.update(testimonials).set(data).where(eq(testimonials.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(testimonials).where(eq(testimonials.id, input.id));
      return { success: true };
    }),
});
