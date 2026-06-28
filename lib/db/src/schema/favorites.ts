import { pgTable, text, timestamp, primaryKey } from "drizzle-orm/pg-core";

export const favoritesTable = pgTable(
  "favorites",
  {
    customerName: text("customer_name").notNull(),
    providerId: text("provider_id").notNull(),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.customerName, t.providerId] })],
);

export type Favorite = typeof favoritesTable.$inferSelect;
