import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { getDb, bookings, eq, sql } from '../db';
import { verifyAdminToken } from './adminAuth';
import { TRPCError } from '@trpc/server';

async function requireAdmin(ctx: any) {
  const authHeader = ctx.req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) throw new TRPCError({ code: 'UNAUTHORIZED' });
  const payload = await verifyAdminToken(authHeader.slice(7));
  if (!payload) throw new TRPCError({ code: 'UNAUTHORIZED' });
}

function isAdmin(ctx: any): Promise<boolean> {
  const authHeader = ctx.req?.headers?.authorization;
  if (!authHeader?.startsWith('Bearer ')) return Promise.resolve(false);
  return verifyAdminToken(authHeader.slice(7)).then(p => !!p).catch(() => false);
}

export const bookingsRouter = router({
  create: publicProcedure
    .input(z.object({
      packageId: z.string().max(128),
      packageName: z.string().max(256),
      serviceType: z.string().max(64),
      appointmentDate: z.string().max(32),
      appointmentTime: z.string().max(16),
      duration: z.string().max(64),
      priceGHS: z.number().min(0).max(1000000),
      priceUSD: z.number().min(0).max(1000000),
      currency: z.string().max(8),
      amountPaid: z.number().min(0).max(1000000),
      customerName: z.string().min(1).max(256),
      customerEmail: z.string().email().max(320),
      customerPhone: z.string().max(32).optional(),
      notes: z.string().max(2000).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      await db.insert(bookings).values({
        ...input,
        customerPhone: input.customerPhone || null,
        notes: input.notes || null,
      });
      // Get the last inserted ID
      const result = await db.select({ id: bookings.id }).from(bookings)
        .orderBy(sql`${bookings.id} DESC`).limit(1);
      return { success: true, bookingId: result[0]?.id || 0 };
    }),

  // Requires booking ID + customer email for verification, OR admin token
  getById: publicProcedure
    .input(z.object({
      bookingId: z.number(),
      customerEmail: z.string().email().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db.select().from(bookings)
        .where(eq(bookings.id, input.bookingId)).limit(1);
      const booking = result[0] || null;
      if (!booking) return null;

      // Admin can view any booking
      if (await isAdmin(ctx)) return booking;

      // Public users must provide matching email
      if (!input.customerEmail || booking.customerEmail !== input.customerEmail) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Please provide the email address used for this booking.',
        });
      }

      // Return limited info for public users (no admin notes)
      const { adminNotes, ...publicBooking } = booking;
      return publicBooking;
    }),

  updateStatus: publicProcedure
    .input(z.object({
      bookingId: z.number(),
      status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
      adminNotes: z.string().max(2000).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await requireAdmin(ctx);
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const updateData: any = { status: input.status };
      if (input.adminNotes) updateData.adminNotes = input.adminNotes;
      if (input.status === 'confirmed') updateData.confirmedAt = new Date();
      if (input.status === 'cancelled') updateData.cancelledAt = new Date();
      await db.update(bookings).set(updateData).where(eq(bookings.id, input.bookingId));
      return { success: true };
    }),

  // Cancel requires email verification to prevent unauthorized cancellations
  cancel: publicProcedure
    .input(z.object({
      bookingId: z.number(),
      customerEmail: z.string().email(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Admin can cancel any booking
      if (await isAdmin(ctx)) {
        await db.update(bookings)
          .set({ status: 'cancelled', cancelledAt: new Date() })
          .where(eq(bookings.id, input.bookingId));
        return { success: true };
      }

      // Public users must provide matching email
      const result = await db.select().from(bookings)
        .where(eq(bookings.id, input.bookingId)).limit(1);
      if (!result[0]) throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found.' });
      if (result[0].customerEmail !== input.customerEmail) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Email does not match this booking.' });
      }
      if (result[0].status === 'cancelled') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Booking is already cancelled.' });
      }

      await db.update(bookings)
        .set({ status: 'cancelled', cancelledAt: new Date() })
        .where(eq(bookings.id, input.bookingId));
      return { success: true };
    }),

  getAllBookings: publicProcedure.query(async ({ ctx }) => {
    await requireAdmin(ctx);
    const db = await getDb();
    if (!db) return [];
    return db.select().from(bookings).orderBy(sql`${bookings.appointmentDate} DESC`);
  }),
});
