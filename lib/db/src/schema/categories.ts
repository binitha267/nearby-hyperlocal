import { pgTable, text, integer } from "drizzle-orm/pg-core";

export const categoriesTable = pgTable("categories", {
  slug: text("slug").primaryKey(),
  label: text("label").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
});

export type Category = typeof categoriesTable.$inferSelect;
