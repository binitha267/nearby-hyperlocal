import { pgTable, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const quotesTable = pgTable("quotes", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull(),
  providerId: text("provider_id").notNull(),
  price: real("price").notNull(),
  etaMinutes: integer("eta_minutes").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Quote = typeof quotesTable.$inferSelect;
