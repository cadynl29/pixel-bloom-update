import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("appRouter", () => {
  describe("auth.me", () => {
    it("returns null for unauthenticated users", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.me();
      expect(result).toBeNull();
    });

    it("returns user for authenticated users", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.me();
      expect(result).toBeDefined();
      expect(result?.openId).toBe("sample-user");
      expect(result?.email).toBe("sample@example.com");
    });
  });

  describe("auth.logout", () => {
    it("clears the session cookie", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.logout();
      expect(result).toEqual({ success: true });
    });
  });

  describe("CMS routes", () => {
    it("cms.getHero returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getHero({ pageSlug: "home" });
      expect(result).toBeNull();
    });

    it("cms.getAllHeroes returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getAllHeroes();
      expect(result).toEqual([]);
    });

    it("cms.getFaqs returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getFaqs();
      expect(result).toEqual([]);
    });

    it("cms.getStats returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getStats();
      expect(result).toEqual([]);
    });

    it("cms.getSocialLinks returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getSocialLinks();
      expect(result).toEqual([]);
    });

    it("cms.getPageSections returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getPageSections({ pageSlug: "home" });
      expect(result).toEqual([]);
    });

    it("cms.getProcessSteps returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getProcessSteps({ pageSlug: "strategy" });
      expect(result).toEqual([]);
    });

    it("cms.getAllSettings returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.cms.getAllSettings();
      expect(result).toEqual([]);
    });
  });

  describe("Portfolio routes", () => {
    it("portfolio.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.portfolio.getAll();
      expect(result).toEqual([]);
    });

    it("portfolio.getById returns null when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.portfolio.getById({ id: 999 });
      expect(result).toBeNull();
    });
  });

  describe("Blog routes", () => {
    it("blog.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.blog.getAll();
      expect(result).toEqual([]);
    });

    it("blog.getBySlug returns null when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.blog.getBySlug({ slug: "test-post" });
      expect(result).toBeNull();
    });
  });

  describe("Team routes", () => {
    it("team.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.team.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("Testimonials routes", () => {
    it("testimonials.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.testimonials.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("Contact routes", () => {
    it("contact.getAll requires admin auth", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.contact.getAll()).rejects.toThrow();
    });
  });

  describe("Newsletter routes", () => {
    it("newsletter.getAll requires admin auth", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.newsletter.getAll()).rejects.toThrow(/UNAUTHORIZED/);
    });
  });

  describe("Services routes", () => {
    it("services.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.services.getAll();
      expect(result).toEqual([]);
    });

    it("services.getBySlug returns null when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.services.getBySlug({ slug: "brand-strategy" });
      expect(result).toBeNull();
    });
  });

  describe("Production Services routes", () => {
    it("productionServices.getAll returns empty array when DB is unavailable", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.productionServices.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("Bookings routes", () => {
    it("bookings.getAllBookings requires admin auth", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.bookings.getAllBookings()).rejects.toThrow();
    });
  });
});
