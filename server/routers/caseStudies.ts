import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, caseStudies, eq, asc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

function parseJsonField(val: string | null): any[] {
  if (!val) return [];
  try { return JSON.parse(val); } catch { return []; }
}

export const caseStudiesRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const items = await db.select().from(caseStudies).orderBy(asc(caseStudies.sortOrder));
    return items.map(item => ({
      ...item,
      images: parseJsonField(item.images),
      services: parseJsonField(item.services),
    }));
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const items = await db.select().from(caseStudies)
        .where(eq(caseStudies.slug, input.slug)).limit(1);
      const item = items[0];
      if (!item) return null;
      return {
        ...item,
        images: parseJsonField(item.images),
        services: parseJsonField(item.services),
      };
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      client: z.string().min(1),
      industry: z.string().optional(),
      challenge: z.string().optional(),
      solution: z.string().optional(),
      results: z.string().optional(),
      image: z.string().optional(),
      images: z.array(z.string()).optional(),
      testimonial: z.string().optional(),
      testimonialAuthor: z.string().optional(),
      testimonialRole: z.string().optional(),
      services: z.array(z.string()).optional(),
      featured: z.boolean().default(false),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(caseStudies).values({
        ...input,
        images: input.images ? JSON.stringify(input.images) : null,
        services: input.services ? JSON.stringify(input.services) : null,
      });
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      slug: z.string().optional(),
      client: z.string().optional(),
      industry: z.string().optional(),
      challenge: z.string().optional(),
      solution: z.string().optional(),
      results: z.string().optional(),
      image: z.string().optional(),
      images: z.array(z.string()).optional(),
      testimonial: z.string().optional(),
      testimonialAuthor: z.string().optional(),
      testimonialRole: z.string().optional(),
      services: z.array(z.string()).optional(),
      featured: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, images, services: svc, ...rest } = input;
      const updateData: any = { ...rest };
      if (images !== undefined) updateData.images = JSON.stringify(images);
      if (svc !== undefined) updateData.services = JSON.stringify(svc);
      await db.update(caseStudies).set(updateData).where(eq(caseStudies.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(caseStudies).where(eq(caseStudies.id, input.id));
      return { success: true };
    }),
});
