import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, blog, eq, and, desc } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return payload;
}

export const blogRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    const posts = await db.select().from(blog)
      .where(eq(blog.published, true))
      .orderBy(desc(blog.publishedAt));
    return posts.map(post => ({
      ...post,
      tags: post.tags ? JSON.parse(post.tags) : [],
    }));
  }),

  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    const posts = await db.select().from(blog).orderBy(desc(blog.createdAt));
    return posts.map(post => ({
      ...post,
      tags: post.tags ? JSON.parse(post.tags) : [],
    }));
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string().max(256) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const posts = await db.select().from(blog)
        .where(and(eq(blog.slug, input.slug), eq(blog.published, true)));
      const post = posts[0];
      if (!post) return null;
      return { ...post, tags: post.tags ? JSON.parse(post.tags) : [] };
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) return null;
      const posts = await db.select().from(blog).where(eq(blog.id, input.id));
      const post = posts[0];
      if (!post) return null;
      return { ...post, tags: post.tags ? JSON.parse(post.tags) : [] };
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1).max(512),
      slug: z.string().min(1).max(256),
      excerpt: z.string().max(2000).optional(),
      content: z.string().min(1).max(100000),
      image: z.string().max(2048).optional(),
      category: z.string().max(128).optional(),
      tags: z.array(z.string().max(64)).max(20).optional(),
      author: z.string().max(256).optional(),
      published: z.boolean().optional(),
      publishedAt: z.string().max(64).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(blog).values({
        ...input,
        tags: input.tags ? JSON.stringify(input.tags) : null,
        publishedAt: input.publishedAt ? new Date(input.publishedAt) : null,
      });
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).max(512).optional(),
      slug: z.string().min(1).max(256).optional(),
      excerpt: z.string().max(2000).optional(),
      content: z.string().min(1).max(100000).optional(),
      image: z.string().max(2048).optional(),
      category: z.string().max(128).optional(),
      tags: z.array(z.string().max(64)).max(20).optional(),
      author: z.string().max(256).optional(),
      published: z.boolean().optional(),
      publishedAt: z.string().max(64).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, tags, publishedAt, ...rest } = input;
      const updateData: any = { ...rest };
      if (tags !== undefined) updateData.tags = JSON.stringify(tags);
      if (publishedAt !== undefined) updateData.publishedAt = publishedAt ? new Date(publishedAt) : null;
      await db.update(blog).set(updateData).where(eq(blog.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(blog).where(eq(blog.id, input.id));
      return { success: true };
    }),
});
