import { Router, type IRouter } from "express";
import {
  db,
  bookingsTable,
  providersTable,
  reviewsTable,
  categoriesTable,
} from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import {
  ListBookingsQueryParams,
  ListBookingsResponse,
  CreateBookingBody,
  GetBookingResponse,
  CompleteBookingResponse,
  ReviewBookingBody,
} from "@workspace/api-zod";
import { CURRENT_CUSTOMER } from "../lib/customer";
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

async function getProviderForBooking(providerId: string) {
  const [p] = await db.select().from(providersTable).where(eq(providersTable.id, providerId));
  return p;
}

router.get("/bookings", async (req, res): Promise<void> => {
  const params = ListBookingsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ message: params.error.message });
    return;
  }

  const conds = [eq(bookingsTable.customerName, CURRENT_CUSTOMER)];
  if (params.data.status) conds.push(eq(bookingsTable.status, params.data.status));

  const rows = await db
    .select({ b: bookingsTable, p: providersTable })
    .from(bookingsTable)
    .innerJoin(providersTable, eq(providersTable.id, bookingsTable.providerId))
    .where(and(...conds))
    .orderBy(desc(bookingsTable.scheduledAt));

  const cats = await db.select().from(categoriesTable);
  const labelMap = new Map(cats.map((c) => [c.slug, c.label]));

  res.json(
    ListBookingsResponse.parse(
      rows.map(({ b, p }) => ({
        id: b.id,
        providerId: p.id,
        providerName: p.name,
        shopName: p.shopName,
        profileImage: p.profileImage,
        category: b.category,
        categoryLabel: labelMap.get(b.category) ?? b.category,
        status: b.status,
        scheduledAt: b.scheduledAt,
        createdAt: b.createdAt,
        price: b.price,
        address: b.address,
        etaMinutes: b.etaMinutes,
        title: b.title,
      })),
    ),
  );
});

router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.message });
    return;
  }

  const { providerId, scheduledAt, address, title, notes } = parsed.data;
  const provider = await getProviderForBooking(providerId);
  if (!provider) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }

  const id = makeId("bk");
  const now = new Date();
  const scheduledDate = new Date(scheduledAt);
  const distance = distanceFromCustomer(provider.lat, provider.lng);
  const eta = etaFor(distance, provider.availability, provider.responseTimeMinutes);

  await db.insert(bookingsTable).values({
    id,
    customerName: CURRENT_CUSTOMER,
    providerId,
    category: provider.category,
    status: "scheduled",
    scheduledAt: scheduledDate,
    createdAt: now,
    price: provider.hourlyRate,
    address,
    etaMinutes: eta,
    title,
    notes: notes ?? null,
    paymentMethod: "UPI",
  });

  const categoryLabel = await getCategoryLabel(provider.category);

  res.status(201).json({
    id,
    providerId,
    providerName: provider.name,
    shopName: provider.shopName,
    profileImage: provider.profileImage,
    category: provider.category,
    categoryLabel,
    status: "scheduled",
    scheduledAt: scheduledDate.toISOString(),
    createdAt: now.toISOString(),
    price: provider.hourlyRate,
    address,
    etaMinutes: eta,
    title,
  });
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const [b] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!b) {
    res.status(404).json({ message: "Booking not found" });
    return;
  }
  const provider = await getProviderForBooking(b.providerId);
  if (!provider) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }
  const categoryLabel = await getCategoryLabel(b.category);

  const [existingReview] = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.bookingId, id));

  const subtotal = b.price;
  const platformFee = Math.round(subtotal * 0.06);
  const tax = Math.round((subtotal + platformFee) * 0.05);
  const total = subtotal + platformFee + tax;
  const invoice = {
    number: `NRBY-${b.id.slice(-6).toUpperCase()}`,
    items: [
      { label: b.title, amount: subtotal },
      { label: "Service charge", amount: platformFee },
      { label: "GST (5%)", amount: tax },
    ],
    subtotal,
    platformFee,
    tax,
    total,
    paymentMethod: b.paymentMethod,
  };

  const timeline = [
    { label: "Booking confirmed", at: b.createdAt.toISOString() },
    {
      label: "Provider on the way",
      at: new Date(b.scheduledAt.getTime() - b.etaMinutes * 60 * 1000).toISOString(),
    },
    { label: "Scheduled arrival", at: b.scheduledAt.toISOString() },
  ];
  if (b.status === "completed") {
    timeline.push({
      label: "Service completed",
      at: new Date(b.scheduledAt.getTime() + 60 * 60 * 1000).toISOString(),
    });
  }

  const guarantee = {
    coveredUntil: new Date(b.scheduledAt.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    description:
      "30-day Nearby Service Guarantee. If anything fails, we re-do the work or refund.",
  };

  const detail = {
    id: b.id,
    providerId: provider.id,
    providerName: provider.name,
    shopName: provider.shopName,
    profileImage: provider.profileImage,
    category: b.category,
    categoryLabel,
    status: b.status,
    scheduledAt: b.scheduledAt,
    createdAt: b.createdAt,
    price: b.price,
    address: b.address,
    etaMinutes: b.etaMinutes,
    title: b.title,
    invoice,
    hasReview: Boolean(existingReview),
    timeline,
    guarantee,
  };

  res.json(GetBookingResponse.parse(detail));
});

router.post("/bookings/:id/complete", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const [b] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!b) {
    res.status(404).json({ message: "Booking not found" });
    return;
  }
  await db
    .update(bookingsTable)
    .set({ status: "completed" })
    .where(eq(bookingsTable.id, id));
  const provider = await getProviderForBooking(b.providerId);
  if (!provider) {
    res.status(404).json({ message: "Provider not found" });
    return;
  }
  const categoryLabel = await getCategoryLabel(b.category);

  res.json(
    CompleteBookingResponse.parse({
      id: b.id,
      providerId: provider.id,
      providerName: provider.name,
      shopName: provider.shopName,
      profileImage: provider.profileImage,
      category: b.category,
      categoryLabel,
      status: "completed",
      scheduledAt: b.scheduledAt,
      createdAt: b.createdAt,
      price: b.price,
      address: b.address,
      etaMinutes: b.etaMinutes,
      title: b.title,
    }),
  );
});

router.post("/bookings/:id/review", async (req, res): Promise<void> => {
  const id = String(req.params["id"]);
  const body = ReviewBookingBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ message: body.error.message });
    return;
  }
  const [b] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!b) {
    res.status(404).json({ message: "Booking not found" });
    return;
  }
  const reviewId = makeId("rv");
  const now = new Date();
  await db.insert(reviewsTable).values({
    id: reviewId,
    bookingId: id,
    providerId: b.providerId,
    customerName: CURRENT_CUSTOMER,
    rating: body.data.rating,
    comment: body.data.comment,
    serviceLabel: b.title,
    createdAt: now,
  });

  const [provider] = await db
    .select()
    .from(providersTable)
    .where(eq(providersTable.id, b.providerId));
  if (provider) {
    const newCount = provider.reviewCount + 1;
    const newAvg =
      (provider.rating * provider.reviewCount + body.data.rating) / newCount;
    await db
      .update(providersTable)
      .set({ reviewCount: newCount, rating: Number(newAvg.toFixed(2)) })
      .where(eq(providersTable.id, b.providerId));
  }

  res.status(201).json({
    id: reviewId,
    bookingId: id,
    providerId: b.providerId,
    customerName: CURRENT_CUSTOMER,
    rating: body.data.rating,
    comment: body.data.comment,
    serviceLabel: b.title,
    createdAt: now.toISOString(),
  });
});

export default router;
