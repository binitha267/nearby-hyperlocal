import { Router, type IRouter } from "express";
import { db, favoritesTable, providersTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { ListFavoritesResponse, AddFavoriteBody } from "@workspace/api-zod";
import { CURRENT_CUSTOMER } from "../lib/customer";
import { decorateProvider, getCategoryLabelMap } from "../lib/providers";

const router: IRouter = Router();

router.get("/favorites", async (_req, res): Promise<void> => {
  const favs = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.customerName, CURRENT_CUSTOMER));
  if (favs.length === 0) {
    res.json([]);
    return;
  }
  const ids = favs.map((f) => f.providerId);
  const providers = await db
    .select()
    .from(providersTable)
    .where(inArray(providersTable.id, ids));
  const labelMap = await getCategoryLabelMap();
  const favSet = new Set(ids);

  res.json(
    ListFavoritesResponse.parse(
      providers.map((p) => decorateProvider(p, labelMap, favSet)),
    ),
  );
});

router.post("/favorites", async (req, res): Promise<void> => {
  const body = AddFavoriteBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ message: body.error.message });
    return;
  }
  const [provider] = await db
    .select()
    .from(providersTable)
    .where(eq(providersTable.id, body.data.providerId));
  if (!provider) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }

  await db
    .insert(favoritesTable)
    .values({ customerName: CURRENT_CUSTOMER, providerId: body.data.providerId })
    .onConflictDoNothing();

  const labelMap = await getCategoryLabelMap();
  const favSet = new Set([body.data.providerId]);
  res.status(201).json(decorateProvider(provider, labelMap, favSet));
});

router.delete("/favorites/:providerId", async (req, res): Promise<void> => {
  const providerId = String(req.params["providerId"]);
  await db
    .delete(favoritesTable)
    .where(
      and(
        eq(favoritesTable.customerName, CURRENT_CUSTOMER),
        eq(favoritesTable.providerId, providerId),
      ),
    );
  res.sendStatus(204);
});

export default router;
