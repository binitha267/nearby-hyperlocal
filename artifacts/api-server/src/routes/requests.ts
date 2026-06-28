import { Router, type IRouter } from "express";
import {
  db,
  requestsTable,
  quotesTable,
  bookingsTable,
  providersTable,
  categoriesTable,
} from "@workspace/db";
import { eq, desc, and, count } from "drizzle-orm";
import {
  ListRequestsQueryParams,
  ListRequestsResponse,
  CreateRequestBody,
  GetRequestResponse,
  AcceptQuoteBody,
} from "@workspace/api-zod";
import { CURRENT_CUSTOMER, CUSTOMER_ADDRESS } from "../lib/customer";
import { distanceFromCustomer, etaFor } from "../lib/geo";

const router: IRouter = Router();

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

async function getCategoryLabel(slug: string): Promise<string> {
  const [c] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.slug, slug));
  return c?.label ?? slug;
}

router.get("/requests", async (req, res): Promise<void> => {
  const params = ListRequestsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ message: params.error.message });
    return;
  }

  const conds = [eq(requestsTable.customerName, CURRENT_CUSTOMER)];
  if (params.data.status) conds.push(eq(requestsTable.status, params.data.status));

  const rows = await db
    .select()
    .from(requestsTable)
    .where(and(...conds))
    .orderBy(desc(requestsTable.createdAt));

  const counts = await db
    .select({ requestId: quotesTable.requestId, c: count() })
    .from(quotesTable)
    .groupBy(quotesTable.requestId);
  const countMap = new Map(counts.map((q) => [q.requestId, Number(q.c)]));

  const cats = await db.select().from(categoriesTable);
  const labelMap = new Map(cats.map((c) => [c.slug, c.label]));

  res.json(
    ListRequestsResponse.parse(
      rows.map((r) => ({
        id: r.id,
        category: r.category,
        categoryLabel: labelMap.get(r.category) ?? r.category,
        title: r.title,
        description: r.description,
        urgency: r.urgency,
        status: r.status,
        createdAt: r.createdAt,
        quoteCount: countMap.get(r.id) ?? 0,
        mediaUrls: r.mediaUrls,
        address: r.address,
        budgetHint: r.budgetHint,
      })),
    ),
  );
});

router.post("/requests", async (req, res): Promise<void> => {
  const parsed = CreateRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const id = makeId("req");
  const now = new Date();

  await db.insert(requestsTable).values({
    id,
    customerName: CURRENT_CUSTOMER,
    category: data.category,
    title: data.title,
    description: data.description,
    urgency: data.urgency,
    status: "open",
    createdAt: now,
    mediaUrls: data.mediaUrls ?? [],
    address: data.address || CUSTOMER_ADDRESS,
    budgetHint: data.budgetHint ?? "",
  });

  // Auto-generate quotes from up to 5 nearest matching providers
  const matching = await db
    .select()
    .from(providersTable)
    .where(eq(providersTable.category, data.category));

  const sorted = matching
    .map((p) => ({
      p,
      d: distanceFromCustomer(p.lat, p.lng),
    }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(5, matching.length));

  const messages = [
    "Thanks for the photos. Will need to inspect before final pricing.",
    "I can come by today and finish in under 2 hours. All parts included.",
    "Fixed-price quote, includes 30-day workmanship guarantee.",
    "Your urgency level fits my open slot this evening. Ready to roll.",
    "Available now, I'm based 10 minutes away. Bringing all standard tools.",
  ];

  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    if (!item) continue;
    const { p, d } = item;
    const baseRate = p.hourlyRate;
    // Simulate spread: -15% to +20% of base
    const factor = 0.85 + Math.random() * 0.35;
    const price = Math.round(baseRate * factor);
    const eta = etaFor(d, p.availability, p.responseTimeMinutes);
    const message = messages[i % messages.length] ?? "Ready to help.";
    await db.insert(quotesTable).values({
      id: makeId("qt"),
      requestId: id,
      providerId: p.id,
      price,
      etaMinutes: eta,
      message,
      createdAt: new Date(now.getTime() + (i + 1) * 60 * 1000),
    });
  }

  if (sorted.length > 0) {
    await db
      .update(requestsTable)
      .set({ status: "quoted" })
      .where(eq(requestsTable.id, id));
  }

  const finalStatus = sorted.length > 0 ? "quoted" : "open";
  const categoryLabel = await getCategoryLabel(data.category);

  res.status(201).json({
    id,
    category: data.category,
    categoryLabel,
    title: data.title,
    description: data.description,
    urgency: data.urgency,
    status: finalStatus,
    createdAt: now.toISOString(),
    quoteCount: sorted.length,
    mediaUrls: data.mediaUrls ?? [],
    address: data.address || CUSTOMER_ADDRESS,
    budgetHint: data.budgetHint ?? "",
  });
});

router.get("/requests/:id", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const [r] = await db.select().from(requestsTable).where(eq(requestsTable.id, id));
  if (!r) {
    res.status(404).json({ message: "Request not found" });
    return;
  }

  const quoteRows = await db
    .select({ q: quotesTable, p: providersTable })
    .from(quotesTable)
    .innerJoin(providersTable, eq(providersTable.id, quotesTable.providerId))
    .where(eq(quotesTable.requestId, id))
    .orderBy(desc(quotesTable.createdAt));

  const categoryLabel = await getCategoryLabel(r.category);

  const detail = {
    id: r.id,
    category: r.category,
    categoryLabel,
    title: r.title,
    description: r.description,
    urgency: r.urgency,
    status: r.status,
    createdAt: r.createdAt,
    quoteCount: quoteRows.length,
    mediaUrls: r.mediaUrls,
    address: r.address,
    budgetHint: r.budgetHint,
    quotes: quoteRows.map(({ q, p }) => ({
      id: q.id,
      providerId: p.id,
      providerName: p.name,
      shopName: p.shopName,
      profileImage: p.profileImage,
      rating: p.rating,
      reviewCount: p.reviewCount,
      price: q.price,
      etaMinutes: q.etaMinutes,
      message: q.message,
      createdAt: q.createdAt,
      distanceKm: Number(distanceFromCustomer(p.lat, p.lng).toFixed(2)),
    })),
  };

  res.json(GetRequestResponse.parse(detail));
});

router.post("/requests/:id/accept", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const body = AcceptQuoteBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ message: body.error.message });
    return;
  }

  const [r] = await db.select().from(requestsTable).where(eq(requestsTable.id, id));
  if (!r) {
    res.status(404).json({ message: "Request not found" });
    return;
  }

  const [q] = await db
    .select()
    .from(quotesTable)
    .where(and(eq(quotesTable.id, body.data.quoteId), eq(quotesTable.requestId, id)));
  if (!q) {
    res.status(404).json({ message: "Quote not found" });
    return;
  }

  const [p] = await db.select().from(providersTable).where(eq(providersTable.id, q.providerId));
  if (!p) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }

  const now = new Date();
  const scheduledAt = new Date(now.getTime() + q.etaMinutes * 60 * 1000);
  const bookingId = makeId("bk");

  await db.insert(bookingsTable).values({
    id: bookingId,
    customerName: CURRENT_CUSTOMER,
    providerId: p.id,
    category: r.category,
    status: "scheduled",
    scheduledAt,
    createdAt: now,
    price: q.price,
    address: r.address,
    etaMinutes: q.etaMinutes,
    title: r.title,
    requestId: r.id,
    paymentMethod: "UPI",
  });

  await db
    .update(requestsTable)
    .set({ status: "booked" })
    .where(eq(requestsTable.id, id));

  const categoryLabel = await getCategoryLabel(r.category);

  res.status(201).json({
    id: bookingId,
    providerId: p.id,
    providerName: p.name,
    shopName: p.shopName,
    profileImage: p.profileImage,
    category: r.category,
    categoryLabel,
    status: "scheduled",
    scheduledAt: scheduledAt.toISOString(),
    createdAt: now.toISOString(),
    price: q.price,
    address: r.address,
    etaMinutes: q.etaMinutes,
    title: r.title,
  });
});

export default router;
