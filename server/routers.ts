import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

// Feature routers
import { adminAuthRouter } from "./routers/adminAuth";
import { portfolioRouter } from "./routers/portfolio";
import { blogRouter } from "./routers/blog";
import { teamRouter } from "./routers/team";
import { testimonialsRouter } from "./routers/testimonials";
import { contactRouter } from "./routers/contact";
import { newsletterRouter } from "./routers/newsletter";
import { productionServicesRouter } from "./routers/productionServices";
import { audioTracksRouter } from "./routers/audioTracks";
import { bookingsRouter } from "./routers/bookings";
import { exchangeRateRouter } from "./routers/exchangeRate";
import { cmsRouter } from "./routers/cms";
import { settingsRouter } from "./routers/settings";
import { servicesRouter } from "./routers/services";
import { uploadRouter } from "./routers/upload";
import { caseStudiesRouter } from './routers/caseStudies';
import { modelsRouter } from './routers/models';

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Feature routers
  adminAuth: adminAuthRouter,
  portfolio: portfolioRouter,
  blog: blogRouter,
  team: teamRouter,
  testimonials: testimonialsRouter,
  contact: contactRouter,
  newsletter: newsletterRouter,
  productionServices: productionServicesRouter,
  audioTracks: audioTracksRouter,
  bookings: bookingsRouter,
  exchangeRate: exchangeRateRouter,
  cms: cmsRouter,
  settings: settingsRouter,
  services: servicesRouter,
  upload: uploadRouter,
  caseStudies: caseStudiesRouter,
  models: modelsRouter,
});

export type AppRouter = typeof appRouter;
