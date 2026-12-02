import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, productionServices, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const packageInput = {
  name: z.string().min(1),
  slug: z.string().optional(),
  associatedService: z.string().optional(),
  description: z.string().optional(),
  priceGHS: z.number().min(0).default(0),
  priceUSD: z.number().min(0).default(0),
  unit: z.string().optional(),
  duration: z.string().optional(),
  requiresTime: z.boolean().default(false),
  popular: z.boolean().default(false),
  isCustom: z.boolean().default(false),
  features: z.array(z.string()).optional(),
  active: z.boolean().default(true),
  sortOrder: z.number().default(0),
};

export const productionServicesRouter = router({
  /** All bookable packages. Admin passes activeOnly:false to see hidden ones too. */
  getAll: publicProcedure
    .input(z.object({
      associatedService: z.string().optional(),
      activeOnly: z.boolean().default(false),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const rows = await db.select().from(productionServices)
        .orderBy(asc(productionServices.sortOrder), asc(productionServices.id));
      return rows.filter(r => {
        if (input?.activeOnly && !r.active) return false;
        if (input?.associatedService && r.associatedService !== input.associatedService) return false;
        return true;
      });
    }),

  getBySlug: publicProcedure
    .input(z.string())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const rows = await db.select().from(productionServices)
        .where(eq(productionServices.slug, input)).limit(1);
      return rows[0] || null;
    }),

  getById: publicProcedure
    .input(z.number())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(productionServices)
        .where(eq(productionServices.id, input)).limit(1);
      return result[0] || null;
    }),

  /** Categories in display order, for building the public tabs. */
  getCategories: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const rows = await db.select().from(productionServices)
      .orderBy(asc(productionServices.sortOrder), asc(productionServices.id));
    const seen: { key: string; count: number }[] = [];
    for (const r of rows) {
      if (!r.active) continue;
      const key = r.associatedService || 'Other';
      const found = seen.find(s => s.key === key);
      if (found) found.count += 1;
      else seen.push({ key, count: 1 });
    }
    return seen;
  }),

  create: publicProcedure
    .input(z.object(packageInput))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { features, slug, ...rest } = input;
      const rows = await db.insert(productionServices).values({
        ...rest,
        slug: slug?.trim() || slugify(input.name),
        features: features ? JSON.stringify(features) : null,
      }).returning({ id: productionServices.id });
      return { success: true, id: rows[0]?.id };
    }),

  update: publicProcedure
    .input(z.object({ id: z.number(), ...packageInput }).partial({ name: true, priceGHS: true, priceUSD: true, requiresTime: true, popular: true, isCustom: true, active: true, sortOrder: true }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, features, slug, ...rest } = input;
      const updateData: any = { ...rest, updatedAt: new Date() };
      if (slug !== undefined) updateData.slug = slug?.trim() || (input.name ? slugify(input.name) : undefined);
      if (features !== undefined) updateData.features = JSON.stringify(features);
      await db.update(productionServices).set(updateData).where(eq(productionServices.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.number())
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(productionServices).where(eq(productionServices.id, input));
      return { success: true };
    }),

  getGrouped: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return {};
    const rows = await db.select().from(productionServices)
      .where(eq(productionServices.active, true))
      .orderBy(asc(productionServices.sortOrder));
    const grouped: Record<string, typeof rows> = {};
    rows.forEach(service => {
      const key = service.associatedService || 'Other';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(service);
    });
    return grouped;
  }),
});
