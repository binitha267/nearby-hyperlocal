import { Router, type IRouter } from "express";
import { db, providersTable, reviewsTable } from "@workspace/db";
import { eq, desc, and, gte, lte, ilike, or } from "drizzle-orm";
import {
  ListProvidersQueryParams,
  ListProvidersResponse,
  GetProviderResponse,
  ListProviderReviewsResponse,
} from "@workspace/api-zod";
import {
  decorateProvider,
  getCategoryLabelMap,
  getFavoriteSet,
  getProviderById,
} from "../lib/providers";

const router: IRouter = Router();

router.get("/providers", async (req, res): Promise<void> => {
  const params = ListProvidersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ message: params.error.message });
    return;
  }

  const { category, search, availability, minRating, maxDistance, sort, favoritesOnly } =
    params.data;

  const conds = [];
  if (category) conds.push(eq(providersTable.category, category));
  if (availability) conds.push(eq(providersTable.availability, availability));
  if (minRating != null) conds.push(gte(providersTable.rating, minRating));
  if (search) {
    const term = `%${search}%`;
    conds.push(
      or(
        ilike(providersTable.name, term),
        ilike(providersTable.shopName, term),
        ilike(providersTable.tagline, term),
      ),
    );
  }

  const whereClause = conds.length ? and(...conds) : undefined;
  const rows = whereClause
    ? await db.select().from(providersTable).where(whereClause)
    : await db.select().from(providersTable);

  const [labelMap, favSet] = await Promise.all([getCategoryLabelMap(), getFavoriteSet()]);

  let decorated = rows.map((p) => decorateProvider(p, labelMap, favSet));
  if (maxDistance != null) decorated = decorated.filter((p) => p.distanceKm <= maxDistance);
  if (favoritesOnly) decorated = decorated.filter((p) => p.isFavorite);

  switch (sort) {
    case "rating":
      decorated.sort((a, b) => b.rating - a.rating);
      break;
    case "price":
      decorated.sort((a, b) => a.hourlyRate - b.hourlyRate);
      break;
    case "eta":
      decorated.sort((a, b) => a.etaMinutes - b.etaMinutes);
      break;
    default:
      decorated.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  res.json(ListProvidersResponse.parse(decorated));
});

router.get("/providers/:id", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const provider = await getProviderById(id);
  if (!provider) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }
  const [labelMap, favSet] = await Promise.all([getCategoryLabelMap(), getFavoriteSet()]);

  const recentReviewRows = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.providerId, id))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(8);

  const decorated = decorateProvider(provider, labelMap, favSet);
  const detail = {
    ...decorated,
    services: provider.services,
    gallery: provider.gallery,
    completionRate: provider.completionRate,
    onTimeRate: provider.onTimeRate,
    responseTimeMinutes: provider.responseTimeMinutes,
    recentReviews: recentReviewRows.map((r) => ({
      id: r.id,
      customerName: r.customerName,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      providerId: r.providerId,
      serviceLabel: r.serviceLabel,
    })),
  };

  res.json(GetProviderResponse.parse(detail));
});

router.get("/providers/:id/reviews", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const rows = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.providerId, id))
    .orderBy(desc(reviewsTable.createdAt));

  res.json(
    ListProviderReviewsResponse.parse(
      rows.map((r) => ({
        id: r.id,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        providerId: r.providerId,
        serviceLabel: r.serviceLabel,
      })),
    ),
  );
});

export default router;
