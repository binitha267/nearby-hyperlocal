import { Router, type IRouter } from "express";
import { db, categoriesTable, providersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ListCategoriesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const cats = await db
    .select()
    .from(categoriesTable)
    .orderBy(categoriesTable.displayOrder);
  const providers = await db.select().from(providersTable);

  const out = cats.map((c) => {
    const p = providers.filter((pr) => pr.category === c.slug);
    const rates = p.map((pr) => pr.hourlyRate);
    const avg =
      rates.length > 0
        ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)
        : 0;
    const lowest = rates.length > 0 ? Math.round(Math.min(...rates)) : 0;
    const highest = rates.length > 0 ? Math.round(Math.max(...rates)) : 0;
    return {
      slug: c.slug,
      label: c.label,
      description: c.description,
      icon: c.icon,
      providerCount: p.length,
      averagePrice: avg,
      lowestPrice: lowest,
      highestPrice: highest,
      color: c.color,
    };
  });

  res.json(ListCategoriesResponse.parse(out));
});

export { router as default };
