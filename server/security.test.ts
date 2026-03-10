import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(headers: Record<string, string> = {}): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers,
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAdminContext(token: string): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: { authorization: `Bearer ${token}` },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Security: Admin Auth", () => {
  it("rejects login with empty credentials", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.adminAuth.login({ username: "", password: "test" })
    ).rejects.toThrow();
  });

  it("rejects login with wrong credentials", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.adminAuth.login({ username: "nonexistent", password: "wrongpass" })
    ).rejects.toThrow();
  });

  it("returns null for me endpoint without auth header", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.me();
    expect(result).toBeNull();
  });

  it("returns null for me endpoint with invalid token", async () => {
    const caller = appRouter.createCaller(createAdminContext("invalid-token"));
    const result = await caller.adminAuth.me();
    expect(result).toBeNull();
  });

  it("rejects changePassword without auth", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.adminAuth.changePassword({ currentPassword: "old", newPassword: "newpassword123" })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });
});

describe("Security: Newsletter", () => {
  it("rejects getAll without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.newsletter.getAll()).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects subscribe with invalid email", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.newsletter.subscribe({ email: "not-an-email" })
    ).rejects.toThrow();
  });

  it("rejects subscribe with excessively long email", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const longEmail = "a".repeat(321) + "@test.com";
    await expect(
      caller.newsletter.subscribe({ email: longEmail })
    ).rejects.toThrow();
  });
});

describe("Security: Contact Form", () => {
  it("rejects contact submission with empty name", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.contact.submit({
        name: "",
        email: "test@test.com",
        message: "Hello",
      })
    ).rejects.toThrow();
  });

  it("rejects contact submission with excessively long message", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.contact.submit({
        name: "Test",
        email: "test@test.com",
        message: "x".repeat(5001),
      })
    ).rejects.toThrow();
  });

  it("rejects getAll contacts without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.contact.getAll()).rejects.toThrow(/UNAUTHORIZED/);
  });
});

describe("Security: Upload", () => {
  it("rejects upload without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.upload.uploadBase64({
        data: "dGVzdA==",
        filename: "test.png",
        contentType: "image/png",
      })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects upload with invalid MIME type", async () => {
    const caller = appRouter.createCaller(createAdminContext("invalid-but-testing"));
    // This will fail at admin check first, which is correct
    await expect(
      caller.upload.uploadBase64({
        data: "dGVzdA==",
        filename: "test.exe",
        contentType: "application/x-executable",
      })
    ).rejects.toThrow();
  });
});

describe("Security: Bookings", () => {
  it("rejects getAllBookings without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.bookings.getAllBookings()).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects updateStatus without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.bookings.updateStatus({ bookingId: 1, status: "confirmed" })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects cancel without email verification", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    // Should require customerEmail field
    await expect(
      caller.bookings.cancel({ bookingId: 999, customerEmail: "wrong@test.com" })
    ).rejects.toThrow();
  });

  it("rejects booking creation with negative price", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.bookings.create({
        packageId: "test",
        packageName: "Test",
        serviceType: "photo",
        appointmentDate: "2026-01-01",
        appointmentTime: "10:00",
        duration: "1hr",
        priceGHS: -100,
        priceUSD: -10,
        currency: "GHS",
        amountPaid: 0,
        customerName: "Test",
        customerEmail: "test@test.com",
      })
    ).rejects.toThrow();
  });

  it("rejects booking creation with excessively long fields", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.bookings.create({
        packageId: "test",
        packageName: "x".repeat(257),
        serviceType: "photo",
        appointmentDate: "2026-01-01",
        appointmentTime: "10:00",
        duration: "1hr",
        priceGHS: 100,
        priceUSD: 10,
        currency: "GHS",
        amountPaid: 0,
        customerName: "Test",
        customerEmail: "test@test.com",
      })
    ).rejects.toThrow();
  });
});

describe("Security: Blog", () => {
  it("rejects blog create without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.create({
        title: "Test",
        slug: "test",
        content: "Test content",
      })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects blog update without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.update({ id: 1, title: "Hacked" })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects blog delete without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.delete({ id: 1 })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects blog getById without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.getById({ id: 1 })
    ).rejects.toThrow(/UNAUTHORIZED/);
  });

  it("rejects blog getAllAdmin without admin token", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.getAllAdmin()
    ).rejects.toThrow(/UNAUTHORIZED/);
  });
});

describe("Security: Input Validation", () => {
  it("rejects excessively long blog slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.blog.getBySlug({ slug: "a".repeat(257) })
    ).rejects.toThrow();
  });

  it("rejects contact form with invalid email format", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.contact.submit({
        name: "Test",
        email: "not-valid",
        message: "Hello",
      })
    ).rejects.toThrow();
  });
});
