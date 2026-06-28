import { pgTable, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  providerId: text("provider_id").notNull(),
  category: text("category").notNull(),
  status: text("status").notNull().default("scheduled"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  price: real("price").notNull(),
  address: text("address").notNull(),
  etaMinutes: integer("eta_minutes").notNull(),
  title: text("title").notNull(),
  requestId: text("request_id"),
  paymentMethod: text("payment_method").notNull().default("UPI"),
  notes: text("notes"),
});

export type BookingRow = typeof bookingsTable.$inferSelect;
