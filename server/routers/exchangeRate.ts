import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, exchangeRates, eq, and } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const exchangeRateRouter = router({
  getRate: publicProcedure
    .input(z.object({
      from: z.string().default('GHS'),
      to: z.string().default('USD'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { rate: 0.0667, source: 'default' };
      const from = input?.from || 'GHS';
      const to = input?.to || 'USD';
      const rates = await db.select().from(exchangeRates)
        .where(and(
          eq(exchangeRates.fromCurrency, from),
          eq(exchangeRates.toCurrency, to),
          eq(exchangeRates.isActive, true)
        ))
        .limit(1);
      if (rates[0]) {
        return { rate: rates[0].rate, source: rates[0].source, fetchedAt: rates[0].fetchedAt };
      }
      return { rate: from === 'GHS' && to === 'USD' ? 0.0667 : 1, source: 'default' };
    }),

  getAll: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(exchangeRates);
  }),

  upsert: publicProcedure
    .input(z.object({
      fromCurrency: z.string(),
      toCurrency: z.string(),
      rate: z.number(),
      source: z.string().default('manual'),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      // Deactivate old rates for same pair
      await db.update(exchangeRates)
        .set({ isActive: false })
        .where(and(
          eq(exchangeRates.fromCurrency, input.fromCurrency),
          eq(exchangeRates.toCurrency, input.toCurrency),
        ));
      // Insert new rate
      await db.insert(exchangeRates).values({
        fromCurrency: input.fromCurrency,
        toCurrency: input.toCurrency,
        rate: input.rate,
        source: input.source,
        fetchedAt: new Date().toISOString(),
        isActive: true,
      });
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(exchangeRates).where(eq(exchangeRates.id, input.id));
      return { success: true };
    }),
});
