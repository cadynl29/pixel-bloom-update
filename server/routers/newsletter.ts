import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, newsletterSubscribers, eq } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const newsletterRouter = router({
  subscribe: publicProcedure
    .input(z.object({ email: z.string().email().max(320) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const existing = await db.select().from(newsletterSubscribers)
        .where(eq(newsletterSubscribers.email, input.email));
      if (existing.length > 0) {
        return { success: true, message: 'Already subscribed!' };
      }
      await db.insert(newsletterSubscribers).values({ email: input.email });
      return { success: true, message: 'Subscribed successfully!' };
    }),

  getAll: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(newsletterSubscribers);
  }),
});
