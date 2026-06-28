import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const requestsTable = pgTable("requests", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  urgency: text("urgency").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  mediaUrls: jsonb("media_urls").$type<string[]>().notNull().default([]),
  address: text("address").notNull(),
  budgetHint: text("budget_hint").notNull().default(""),
});

export type ServiceRequestRow = typeof requestsTable.$inferSelect;
