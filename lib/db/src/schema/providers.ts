import { pgTable, text, integer, real, boolean, jsonb } from "drizzle-orm/pg-core";

export type ProviderService = { name: string; price: number; unit: string };

export const providersTable = pgTable("providers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  shopName: text("shop_name").notNull(),
  category: text("category").notNull(),
  experienceYears: integer("experience_years").notNull(),
  rating: real("rating").notNull(),
  reviewCount: integer("review_count").notNull().default(0),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  hourlyRate: real("hourly_rate").notNull(),
  availability: text("availability").notNull(),
  servicesCompleted: integer("services_completed").notNull().default(0),
  verified: boolean("verified").notNull().default(false),
  profileImage: text("profile_image").notNull(),
  shopAddress: text("shop_address").notNull(),
  bio: text("bio").notNull(),
  tagline: text("tagline").notNull(),
  completionRate: real("completion_rate").notNull().default(0.95),
  onTimeRate: real("on_time_rate").notNull().default(0.92),
  responseTimeMinutes: integer("response_time_minutes").notNull().default(15),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  services: jsonb("services").$type<ProviderService[]>().notNull().default([]),
});

export type Provider = typeof providersTable.$inferSelect;
