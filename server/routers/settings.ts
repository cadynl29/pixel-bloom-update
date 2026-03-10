import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, siteSettings, eq } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const settingsRouter = router({
  getByKey: publicProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(siteSettings)
        .where(eq(siteSettings.settingKey, input.key)).limit(1);
      return result[0] || null;
    }),

  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(siteSettings);
  }),

  upsert: publicProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
      type: z.string().optional(),
      description: z.string().optional(),
      category: z.string().optional(),
      label: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const existing = await db.select().from(siteSettings)
        .where(eq(siteSettings.settingKey, input.key)).limit(1);
      if (existing.length > 0) {
        await db.update(siteSettings).set({
          settingValue: input.value,
          settingType: input.type || existing[0].settingType,
          category: input.category || existing[0].category,
          label: input.label || existing[0].label,
          description: input.description || existing[0].description,
        }).where(eq(siteSettings.settingKey, input.key));
      } else {
        await db.insert(siteSettings).values({
          settingKey: input.key,
          settingValue: input.value,
          settingType: input.type || 'text',
          category: input.category || 'general',
          label: input.label || input.key,
          description: input.description,
        });
      }
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ key: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(siteSettings).where(eq(siteSettings.settingKey, input.key));
      return { success: true };
    }),
});
