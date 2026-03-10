import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, contactSubmissions, eq } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const contactRouter = router({
  submit: publicProcedure
    .input(z.object({
      name: z.string().min(1).max(256).transform(s => s.trim()),
      email: z.string().email().max(320),
      company: z.string().max(256).optional(),
      subject: z.string().max(512).optional(),
      budgetRange: z.string().max(64).optional(),
      message: z.string().min(1).max(5000).transform(s => s.trim()),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(contactSubmissions).values({
        name: input.name,
        email: input.email,
        company: input.company || null,
        subject: input.subject || null,
        budgetRange: input.budgetRange || null,
        message: input.message,
      });
      return { success: true };
    }),

  getAll: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(contactSubmissions);
  }),
});
