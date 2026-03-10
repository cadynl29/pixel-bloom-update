import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import {
  getDb, heroSections, pageSections, siteSettings, faqs, stats,
  processSteps, navigationItems, socialLinks, eq, and, asc
} from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

export const cmsRouter = router({
  // === HERO SECTIONS ===
  getHero: publicProcedure
    .input(z.object({ pageSlug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(heroSections)
        .where(eq(heroSections.pageSlug, input.pageSlug)).limit(1);
      return result[0] || null;
    }),

  getAllHeroes: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(heroSections).orderBy(asc(heroSections.pageSlug));
  }),

  upsertHero: publicProcedure
    .input(z.object({
      pageSlug: z.string(),
      heading: z.string(),
      subheading: z.string().optional(),
      description: z.string().optional(),
      ctaText: z.string().optional(),
      ctaLink: z.string().optional(),
      backgroundType: z.string().optional(),
      backgroundValue: z.string().optional(),
      mediaUrl: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const existing = await db.select().from(heroSections)
        .where(eq(heroSections.pageSlug, input.pageSlug)).limit(1);
      if (existing.length > 0) {
        await db.update(heroSections).set(input).where(eq(heroSections.pageSlug, input.pageSlug));
      } else {
        await db.insert(heroSections).values(input);
      }
      return { success: true };
    }),

  deleteHero: publicProcedure
    .input(z.object({ pageSlug: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(heroSections).where(eq(heroSections.pageSlug, input.pageSlug));
      return { success: true };
    }),

  // === PAGE SECTIONS ===
  getPageSections: publicProcedure
    .input(z.object({ pageSlug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(pageSections)
        .where(and(eq(pageSections.pageSlug, input.pageSlug), eq(pageSections.isActive, true)))
        .orderBy(asc(pageSections.sortOrder));
    }),

  getPageSection: publicProcedure
    .input(z.object({ pageSlug: z.string(), sectionKey: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(pageSections)
        .where(and(
          eq(pageSections.pageSlug, input.pageSlug),
          eq(pageSections.sectionKey, input.sectionKey)
        )).limit(1);
      return result[0] || null;
    }),

  getAllPageSections: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(pageSections).orderBy(asc(pageSections.sortOrder));
  }),

  upsertPageSection: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      pageSlug: z.string(),
      sectionKey: z.string(),
      sectionType: z.string(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      content: z.string().optional(),
      backgroundType: z.string().optional(),
      backgroundValue: z.string().optional(),
      isActive: z.boolean().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(pageSections).set(data).where(eq(pageSections.id, id));
      } else {
        await db.insert(pageSections).values(input);
      }
      return { success: true };
    }),

  deletePageSection: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(pageSections).where(eq(pageSections.id, input.id));
      return { success: true };
    }),

  // === SITE SETTINGS ===
  getSetting: publicProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(siteSettings)
        .where(eq(siteSettings.settingKey, input.key)).limit(1);
      return result[0] || null;
    }),

  getAllSettings: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(siteSettings);
  }),

  upsertSetting: publicProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
      type: z.string().optional(),
      category: z.string().optional(),
      label: z.string().optional(),
      description: z.string().optional(),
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

  deleteSetting: publicProcedure
    .input(z.object({ key: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(siteSettings).where(eq(siteSettings.settingKey, input.key));
      return { success: true };
    }),

  // === FAQS ===
  getFaqs: publicProcedure
    .input(z.object({ pageSlug: z.string().optional() }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      if (input?.pageSlug) {
        return db.select().from(faqs)
          .where(and(eq(faqs.pageSlug, input.pageSlug), eq(faqs.isActive, true)))
          .orderBy(asc(faqs.sortOrder));
      }
      return db.select().from(faqs)
        .where(eq(faqs.isActive, true))
        .orderBy(asc(faqs.sortOrder));
    }),

  getAllFaqs: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(faqs).orderBy(asc(faqs.sortOrder));
  }),

  upsertFaq: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      question: z.string(),
      answer: z.string(),
      category: z.string().optional(),
      pageSlug: z.string().optional(),
      sortOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(faqs).set(data).where(eq(faqs.id, id));
      } else {
        await db.insert(faqs).values(input);
      }
      return { success: true };
    }),

  deleteFaq: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(faqs).where(eq(faqs.id, input.id));
      return { success: true };
    }),

  // === STATS ===
  getStats: publicProcedure
    .input(z.object({ pageSlug: z.string().optional() }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      if (input?.pageSlug) {
        return db.select().from(stats)
          .where(and(eq(stats.pageSlug, input.pageSlug), eq(stats.isActive, true)))
          .orderBy(asc(stats.sortOrder));
      }
      return db.select().from(stats)
        .where(eq(stats.isActive, true))
        .orderBy(asc(stats.sortOrder));
    }),

  getAllStats: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(stats).orderBy(asc(stats.sortOrder));
  }),

  upsertStat: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      label: z.string(),
      value: z.string(),
      suffix: z.string().optional(),
      iconName: z.string().optional(),
      pageSlug: z.string().optional(),
      sortOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(stats).set(data).where(eq(stats.id, id));
      } else {
        await db.insert(stats).values(input);
      }
      return { success: true };
    }),

  deleteStat: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(stats).where(eq(stats.id, input.id));
      return { success: true };
    }),

  // === PROCESS STEPS ===
  getProcessSteps: publicProcedure
    .input(z.object({ pageSlug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(processSteps)
        .where(and(eq(processSteps.pageSlug, input.pageSlug), eq(processSteps.isActive, true)))
        .orderBy(asc(processSteps.sortOrder));
    }),

  getAllProcessSteps: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(processSteps).orderBy(asc(processSteps.sortOrder));
  }),

  upsertProcessStep: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      pageSlug: z.string(),
      title: z.string(),
      description: z.string().optional(),
      iconName: z.string().optional(),
      sortOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(processSteps).set(data).where(eq(processSteps.id, id));
      } else {
        await db.insert(processSteps).values(input);
      }
      return { success: true };
    }),

  deleteProcessStep: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(processSteps).where(eq(processSteps.id, input.id));
      return { success: true };
    }),

  // === NAVIGATION ITEMS ===
  getNavigation: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(navigationItems)
      .where(eq(navigationItems.isActive, true))
      .orderBy(asc(navigationItems.sortOrder));
  }),

  getAllNavigation: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(navigationItems).orderBy(asc(navigationItems.sortOrder));
  }),

  upsertNavigation: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      label: z.string(),
      href: z.string(),
      parentId: z.number().optional(),
      iconName: z.string().optional(),
      sortOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(navigationItems).set(data).where(eq(navigationItems.id, id));
      } else {
        await db.insert(navigationItems).values(input);
      }
      return { success: true };
    }),

  deleteNavigation: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(navigationItems).where(eq(navigationItems.id, input.id));
      return { success: true };
    }),

  // === SOCIAL LINKS ===
  getSocialLinks: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(socialLinks)
      .where(eq(socialLinks.isActive, true))
      .orderBy(asc(socialLinks.sortOrder));
  }),

  getAllSocialLinks: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder));
  }),

  upsertSocialLink: publicProcedure
    .input(z.object({
      id: z.number().optional(),
      platform: z.string(),
      url: z.string(),
      iconName: z.string().optional(),
      sortOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      if (input.id) {
        const { id, ...data } = input;
        await db.update(socialLinks).set(data).where(eq(socialLinks.id, id));
      } else {
        await db.insert(socialLinks).values(input);
      }
      return { success: true };
    }),

  deleteSocialLink: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.delete(socialLinks).where(eq(socialLinks.id, input.id));
      return { success: true };
    }),
});
