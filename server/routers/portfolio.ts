import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, portfolio, eq, desc, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

// Helper to parse tags - handles both JSON arrays and comma-separated strings
function parseTags(tags: string): string[] {
  try {
    const parsed = JSON.parse(tags);
    if (Array.isArray(parsed)) return parsed;
    return [String(parsed)];
  } catch {
    // Fallback: treat as comma-separated string
    return tags.split(',').map(t => t.trim()).filter(Boolean);
  }
}

// Admin middleware for this router
async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return payload;
}

export const portfolioRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(portfolio).orderBy(asc(portfolio.sortOrder));
    return items.map(item => ({
      ...item,
      tags: item.tags ? parseTags(item.tags) : [],
    }));
  }),

  getFeatured: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(portfolio)
      .where(eq(portfolio.featured, true))
      .orderBy(asc(portfolio.sortOrder));
    return items.map(item => ({
      ...item,
      tags: item.tags ? parseTags(item.tags) : [],
    }));
  }),

  getHomepage: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(portfolio)
      .where(eq(portfolio.showOnHomepage, true))
      .orderBy(asc(portfolio.sortOrder));
    return items.map(item => ({
      ...item,
      tags: item.tags ? parseTags(item.tags) : [],
    }));
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const items = await db.select().from(portfolio)
        .where(eq(portfolio.id, input.id)).limit(1);
      const item = items[0];
      if (!item) return null;
      return { ...item, tags: item.tags ? parseTags(item.tags) : [] };
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      category: z.string().min(1),
      description: z.string().optional(),
      image: z.string().optional(),
      client: z.string().optional(),
      year: z.string().optional(),
      tags: z.array(z.string()).optional(),
      featured: z.boolean().optional(),
      showOnHomepage: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(portfolio).values({
        ...input,
        tags: input.tags ? JSON.stringify(input.tags) : null,
        featured: input.featured ?? false,
        showOnHomepage: input.showOnHomepage ?? false,
        sortOrder: input.sortOrder ?? 0,
      });
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      category: z.string().min(1).optional(),
      description: z.string().optional(),
      image: z.string().optional(),
      client: z.string().optional(),
      year: z.string().optional(),
      tags: z.array(z.string()).optional(),
      featured: z.boolean().optional(),
      showOnHomepage: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, tags, ...rest } = input;
      const updateData: any = { ...rest };
      if (tags !== undefined) updateData.tags = JSON.stringify(tags);
      await db.update(portfolio).set(updateData).where(eq(portfolio.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(portfolio).where(eq(portfolio.id, input.id));
      return { success: true };
    }),
});
