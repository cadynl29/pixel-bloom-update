import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, services, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const servicesRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(services)
      .where(eq(services.active, true))
      .orderBy(asc(services.sortOrder));
    return items.map(item => ({
      ...item,
      features: item.features ? JSON.parse(item.features) : [],
    }));
  }),

  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(services).orderBy(asc(services.sortOrder));
    return items.map(item => ({
      ...item,
      features: item.features ? JSON.parse(item.features) : [],
    }));
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const items = await db.select().from(services)
        .where(eq(services.slug, input.slug)).limit(1);
      const item = items[0];
      if (!item) return null;
      return { ...item, features: item.features ? JSON.parse(item.features) : [] };
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      icon: z.string().optional(),
      features: z.array(z.string()).optional(),
      image: z.string().optional(),
      active: z.boolean().default(true),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(services).values({
        ...input,
        features: input.features ? JSON.stringify(input.features) : null,
      });
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
      features: z.array(z.string()).optional(),
      image: z.string().optional(),
      active: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, features, ...rest } = input;
      const updateData: any = { ...rest };
      if (features !== undefined) updateData.features = JSON.stringify(features);
      await db.update(services).set(updateData).where(eq(services.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(services).where(eq(services.id, input.id));
      return { success: true };
    }),
});
