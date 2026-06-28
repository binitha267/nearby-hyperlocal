import { db, providersTable, categoriesTable, favoritesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { distanceFromCustomer, etaFor } from "./geo";
import { CURRENT_CUSTOMER } from "./customer";

export type ProviderRow = typeof providersTable.$inferSelect;

export async function getCategoryLabelMap(): Promise<Record<string, string>> {
  const cats = await db.select().from(categoriesTable);
  const map: Record<string, string> = {};
  for (const c of cats) map[c.slug] = c.label;
  return map;
}

export async function getFavoriteSet(): Promise<Set<string>> {
  const favs = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.customerName, CURRENT_CUSTOMER));
  return new Set(favs.map((f) => f.providerId));
}

export function decorateProvider(
  p: ProviderRow,
  categoryLabelMap: Record<string, string>,
  favoriteSet: Set<string>,
) {
  const distanceKm = Number(distanceFromCustomer(p.lat, p.lng).toFixed(2));
  const etaMinutes = etaFor(distanceKm, p.availability, p.responseTimeMinutes);
  return {
    id: p.id,
    name: p.name,
    shopName: p.shopName,
    category: p.category,
    categoryLabel: categoryLabelMap[p.category] ?? p.category,
    rating: p.rating,
    reviewCount: p.reviewCount,
    experienceYears: p.experienceYears,
    distanceKm,
    etaMinutes,
    hourlyRate: p.hourlyRate,
    availability: p.availability,
    servicesCompleted: p.servicesCompleted,
    verified: p.verified,
    profileImage: p.profileImage,
    shopAddress: p.shopAddress,
    lat: p.lat,
    lng: p.lng,
    isFavorite: favoriteSet.has(p.id),
    bio: p.bio,
    tagline: p.tagline,
  };
}

export async function getProviderById(id: string): Promise<ProviderRow | undefined> {
  const [p] = await db.select().from(providersTable).where(eq(providersTable.id, id));
  return p;
}

export async function isProviderFavorited(providerId: string): Promise<boolean> {
  const [f] = await db
    .select()
    .from(favoritesTable)
    .where(
      and(
        eq(favoritesTable.customerName, CURRENT_CUSTOMER),
        eq(favoritesTable.providerId, providerId),
      ),
    );
  return Boolean(f);
}
