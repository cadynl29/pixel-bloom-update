import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, productionServices, eq, desc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const productionServicesRouter = router({
  getAll: publicProcedure
    .input(z.object({
      associatedService: z.string().optional(),
      activeOnly: z.boolean().optional().default(true),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      let query = db.select().from(productionServices);
      if (input?.activeOnly) {
        query = query.where(eq(productionServices.active, true)) as any;
      }
      const services = await query.orderBy(desc(productionServices.sortOrder));
      if (input?.associatedService) {
        return services.filter(s => s.associatedService === input.associatedService);
      }
      return services;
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

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      priceGHS: z.number().min(0),
      priceUSD: z.number().min(0),
      duration: z.string().optional(),
      description: z.string().optional(),
      associatedService: z.string().optional(),
      features: z.array(z.string()).optional(),
      active: z.boolean().default(true),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(productionServices).values({
        ...input,
        features: input.features ? JSON.stringify(input.features) : null,
      });
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      priceGHS: z.number().min(0).optional(),
      priceUSD: z.number().min(0).optional(),
      duration: z.string().optional(),
      description: z.string().optional(),
      associatedService: z.string().optional(),
      features: z.array(z.string()).optional(),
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
    const services = await db.select().from(productionServices)
      .where(eq(productionServices.active, true))
      .orderBy(desc(productionServices.sortOrder));
    const grouped: Record<string, typeof services> = {};
    services.forEach(service => {
      const key = service.associatedService || 'Other';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(service);
    });
    return grouped;
  }),
});
