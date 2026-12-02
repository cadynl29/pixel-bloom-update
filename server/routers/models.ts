import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, eq, asc, models, modelGallery } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const modelsRouter = router({
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(models).where(eq(models.active, true)).orderBy(asc(models.sortOrder));
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const [model] = await db.select().from(models).where(eq(models.id, input.id));
      if (!model) return null;
      const gallery = await db.select().from(modelGallery)
        .where(eq(modelGallery.modelId, input.id))
        .orderBy(asc(modelGallery.sortOrder));
      return { ...model, gallery };
    }),

  getFeatured: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(models)
      .where(eq(models.active, true))
      .orderBy(asc(models.sortOrder));
  }),

  // Admin procedures
  getAllAdmin: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(models).orderBy(asc(models.sortOrder));
  }),

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      gender: z.enum(['female', 'male']),
      height: z.string().optional(),
      weight: z.string().optional(),
      eyeColor: z.string().optional(),
      hairColor: z.string().optional(),
      bustChest: z.string().optional(),
      waist: z.string().optional(),
      shoe: z.string().optional(),
      profileImage: z.string().optional(),
      bio: z.string().optional(),
      instagram: z.string().optional(),
      active: z.boolean().default(true),
      featured: z.boolean().default(false),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const result = await db.insert(models).values(input).returning({ id: models.id });
      return { success: true, id: result[0]?.id };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      gender: z.enum(['female', 'male']).optional(),
      height: z.string().optional(),
      weight: z.string().optional(),
      eyeColor: z.string().optional(),
      hairColor: z.string().optional(),
      bustChest: z.string().optional(),
      waist: z.string().optional(),
      shoe: z.string().optional(),
      profileImage: z.string().optional(),
      bio: z.string().optional(),
      instagram: z.string().optional(),
      active: z.boolean().optional(),
      featured: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const { id, ...data } = input;
      await db.update(models).set(data).where(eq(models.id, id));
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      // Delete gallery images first
      await db.delete(modelGallery).where(eq(modelGallery.modelId, input.id));
      await db.delete(models).where(eq(models.id, input.id));
      return { success: true };
    }),

  // Gallery management
  getGallery: publicProcedure
    .input(z.object({ modelId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(modelGallery)
        .where(eq(modelGallery.modelId, input.modelId))
        .orderBy(asc(modelGallery.sortOrder));
    }),

  addGalleryImage: publicProcedure
    .input(z.object({
      modelId: z.number(),
      imageUrl: z.string().min(1),
      caption: z.string().optional(),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(modelGallery).values(input);
      return { success: true };
    }),

  removeGalleryImage: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(modelGallery).where(eq(modelGallery.id, input.id));
      return { success: true };
    }),

  reorderGallery: publicProcedure
    .input(z.object({
      orderedIds: z.array(z.number()),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      for (let i = 0; i < input.orderedIds.length; i++) {
        await db.update(modelGallery)
          .set({ sortOrder: i })
          .where(eq(modelGallery.id, input.orderedIds[i]));
      }
      return { success: true };
    }),
});
