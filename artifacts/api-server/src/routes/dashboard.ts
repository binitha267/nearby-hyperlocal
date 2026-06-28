import { Router, type IRouter } from "express";
import {
  db,
  bookingsTable,
  providersTable,
  reviewsTable,
  requestsTable,
  categoriesTable,
} from "@workspace/db";
import { eq, desc, asc, and } from "drizzle-orm";
import {
  GetPriceStatsQueryParams,
  GetPriceStatsResponse,
  GetTopProvidersQueryParams,
  GetTopProvidersResponse,
  GetDashboardSummaryResponse,
  GetRecentActivityResponse,
  GetRecommendationsResponse,
} from "@workspace/api-zod";
import { CURRENT_CUSTOMER } from "../lib/customer";
import { decorateProvider, getCategoryLabelMap, getFavoriteSet } from "../lib/providers";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const myBookings = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.customerName, CURRENT_CUSTOMER));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const activeBookings = myBookings.filter(
    (b) => b.status === "scheduled" || b.status === "in_progress",
  ).length;

  const completedThisMonth = myBookings.filter(
    (b) => b.status === "completed" && b.scheduledAt >= monthStart,
  ).length;

  const myRequests = await db
    .select()
    .from(requestsTable)
    .where(eq(requestsTable.customerName, CURRENT_CUSTOMER));
  const openRequests = myRequests.filter(
    (r) => r.status === "open" || r.status === "quoted",
  ).length;

  // Savings vs market avg
  const allProviders = await db.select().from(providersTable);
  const ratesByCat = new Map<string, number[]>();
  for (const p of allProviders) {
    const arr = ratesByCat.get(p.category) ?? [];
    arr.push(p.hourlyRate);
    ratesByCat.set(p.category, arr);
  }
  let savings = 0;
  for (const b of myBookings) {
    if (b.status === "cancelled") continue;
    const rates = ratesByCat.get(b.category) ?? [];
    if (rates.length === 0) continue;
    const avg = rates.reduce((a, c) => a + c, 0) / rates.length;
    if (b.price < avg) savings += avg - b.price;
  }

  const myReviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.customerName, CURRENT_CUSTOMER));
  const avgGiven =
    myReviews.length > 0
      ? Number(
          (myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length).toFixed(2),
        )
      : 0;

  // Find next upcoming booking
  const upcomingRows = await db
    .select({ b: bookingsTable, p: providersTable })
    .from(bookingsTable)
    .innerJoin(providersTable, eq(providersTable.id, bookingsTable.providerId))
    .where(
      and(
        eq(bookingsTable.customerName, CURRENT_CUSTOMER),
        eq(bookingsTable.status, "scheduled"),
      ),
    )
    .orderBy(asc(bookingsTable.scheduledAt))
    .limit(1);

  const cats = await db.select().from(categoriesTable);
  const labelMap = new Map(cats.map((c) => [c.slug, c.label]));

  const upcomingBooking = upcomingRows[0]
    ? (() => {
        const { b, p } = upcomingRows[0]!;
        return {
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
        };
      })()
    : null;

  const hour = now.getHours();
  const greetWord =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = CURRENT_CUSTOMER.split(" ")[0];

  res.json(
    GetDashboardSummaryResponse.parse({
      greeting: `${greetWord}, ${firstName}`,
      activeBookings,
      openRequests,
      completedThisMonth,
      lifetimeSavings: Math.round(savings),
      averageRatingGiven: avgGiven,
      upcomingBooking,
    }),
  );
});

router.get("/dashboard/activity", async (_req, res): Promise<void> => {
  const recentBookings = await db
    .select({ b: bookingsTable, p: providersTable })
    .from(bookingsTable)
    .innerJoin(providersTable, eq(providersTable.id, bookingsTable.providerId))
    .where(eq(bookingsTable.customerName, CURRENT_CUSTOMER))
    .orderBy(desc(bookingsTable.createdAt))
    .limit(8);

  const recentRequests = await db
    .select()
    .from(requestsTable)
    .where(eq(requestsTable.customerName, CURRENT_CUSTOMER))
    .orderBy(desc(requestsTable.createdAt))
    .limit(8);

  const recentReviews = await db
    .select({ r: reviewsTable, p: providersTable })
    .from(reviewsTable)
    .innerJoin(providersTable, eq(providersTable.id, reviewsTable.providerId))
    .where(eq(reviewsTable.customerName, CURRENT_CUSTOMER))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(6);

  const events: Array<{
    id: string;
    kind: "request" | "quote" | "booking" | "review" | "favorite";
    title: string;
    description: string;
    at: string;
    icon: string;
  }> = [];

  for (const { b, p } of recentBookings) {
    events.push({
      id: `bk-${b.id}`,
      kind: "booking",
      title:
        b.status === "completed"
          ? `Completed: ${b.title}`
          : b.status === "scheduled"
            ? `Booked: ${b.title}`
            : b.title,
      description: `${p.name} · ${p.shopName} · ₹${b.price}`,
      at: b.createdAt.toISOString(),
      icon: "calendar-check",
    });
  }
  for (const r of recentRequests) {
    events.push({
      id: `rq-${r.id}`,
      kind: "request",
      title: `Posted: ${r.title}`,
      description: `${r.urgency.replace("_", " ")} · ${r.status}`,
      at: r.createdAt.toISOString(),
      icon: "clipboard-list",
    });
  }
  for (const { r, p } of recentReviews) {
    events.push({
      id: `rv-${r.id}`,
      kind: "review",
      title: `Reviewed ${p.name}`,
      description: `${r.rating}★ — ${r.comment.slice(0, 80)}${r.comment.length > 80 ? "…" : ""}`,
      at: r.createdAt.toISOString(),
      icon: "star",
    });
  }

  events.sort((a, b) => (a.at < b.at ? 1 : -1));
  res.json(GetRecentActivityResponse.parse(events.slice(0, 12)));
});

router.get("/dashboard/recommendations", async (_req, res): Promise<void> => {
  const myBookings = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.customerName, CURRENT_CUSTOMER));

  const cats = await db.select().from(categoriesTable);
  const labelMap = new Map(cats.map((c) => [c.slug, c.label]));
  const colorMap = new Map(cats.map((c) => [c.slug, c.color]));

  const recsByCat: Record<
    string,
    { title: string; reason: string; dueIn: string }
  > = {
    plumbing: {
      title: "Quarterly tap & seal check",
      reason: "Last plumbing visit was 90+ days ago. Catch leaks early.",
      dueIn: "Due this week",
    },
    electrical: {
      title: "Pre-monsoon switchboard inspection",
      reason: "Monsoon power surges damage older wiring. Quick 45-min check.",
      dueIn: "Due in 10 days",
    },
    cleaning: {
      title: "Deep clean — kitchen & bath",
      reason: "Top-rated cleaners are open this Saturday at standard rates.",
      dueIn: "Best slot Sat",
    },
    ac_repair: {
      title: "AC service before peak summer",
      reason: "Cooling drops 15% without an annual service. Slots filling up.",
      dueIn: "Book this month",
    },
    pest_control: {
      title: "Cockroach gel treatment",
      reason: "Recommended every 4 months to stay ahead of breeding cycles.",
      dueIn: "Due in 2 weeks",
    },
    carpentry: {
      title: "Hinge & drawer tune-up",
      reason: "Many homes need this annually after monsoon swelling.",
      dueIn: "Flexible",
    },
    painting: {
      title: "Touch-up walls & woodwork",
      reason: "Light touch-up extends finish by 18 months.",
      dueIn: "Flexible",
    },
    appliance_repair: {
      title: "Washing machine descale",
      reason: "Bengaluru hard water builds scale every 6 months.",
      dueIn: "Due this month",
    },
  };

  // Only show recs for categories that actually exist in the system
  const validSlugs = new Set(cats.map((c) => c.slug));
  const usedCats = new Set(myBookings.map((b) => b.category));
  const usedRecs = Array.from(usedCats)
    .filter((c) => recsByCat[c] && validSlugs.has(c))
    .map((c) => ({ slug: c, ...recsByCat[c]! }));
  const newRecs = Object.entries(recsByCat)
    .filter(([slug]) => !usedCats.has(slug) && validSlugs.has(slug))
    .slice(0, 3)
    .map(([slug, r]) => ({ slug, ...r }));

  const all = [...usedRecs, ...newRecs].slice(0, 5);

  res.json(
    GetRecommendationsResponse.parse(
      all.map((r, i) => ({
        id: `rec-${r.slug}-${i}`,
        title: r.title,
        reason: r.reason,
        category: r.slug,
        categoryLabel: labelMap.get(r.slug) ?? r.slug,
        dueIn: r.dueIn,
        accentColor: colorMap.get(r.slug) ?? "#cf7e3a",
      })),
    ),
  );
});

router.get("/dashboard/price-stats", async (req, res): Promise<void> => {
  const params = GetPriceStatsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ message: params.error.message });
    return;
  }

  const cats = await db.select().from(categoriesTable);
  const allProviders = await db.select().from(providersTable);

  const filteredCats = params.data.category
    ? cats.filter((c) => c.slug === params.data.category)
    : cats;

  // Trend: deterministic pseudo-trend per category slug
  const trendFor = (slug: string): number => {
    let h = 0;
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 1000;
    const t = (h % 21) - 10; // -10..+10
    return Number((t / 100).toFixed(2)); // -0.10..+0.10
  };

  const stats = filteredCats.map((c) => {
    const ps = allProviders.filter((p) => p.category === c.slug);
    const rates = ps.map((p) => p.hourlyRate).sort((a, b) => a - b);
    const lowest = Math.round(rates[0] ?? 0);
    const highest = Math.round(rates[rates.length - 1] ?? 0);
    const average =
      rates.length > 0 ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : 0;

    return {
      category: c.slug,
      categoryLabel: c.label,
      lowest,
      average,
      highest,
      samples: ps.length,
      unit: "visit",
      trend: trendFor(c.slug),
    };
  });

  res.json(GetPriceStatsResponse.parse(stats));
});

router.get("/dashboard/top-providers", async (req, res): Promise<void> => {
  const params = GetTopProvidersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ message: params.error.message });
    return;
  }
  const limit = params.data.limit ?? 5;

  const rows = await db.select().from(providersTable);
  const labelMap = await getCategoryLabelMap();
  const favSet = await getFavoriteSet();

  const sorted = rows
    .map((p) => decorateProvider(p, labelMap, favSet))
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, limit);
  res.json(GetTopProvidersResponse.parse(sorted));
});

export default router;
