import {
  db,
  categoriesTable,
  providersTable,
  reviewsTable,
  bookingsTable,
  requestsTable,
  quotesTable,
  favoritesTable,
} from "@workspace/db";
import { CURRENT_CUSTOMER, CUSTOMER_ADDRESS } from "../lib/customer";

function id(prefix: string, n: number): string {
  return `${prefix}_${n.toString().padStart(4, "0")}`;
}

const categories = [
  {
    slug: "plumbing",
    label: "Plumbing",
    description: "Leaks, taps, blockages, water heaters, pipe fittings.",
    icon: "wrench",
    color: "#cf7e3a",
    displayOrder: 1,
  },
  {
    slug: "electrical",
    label: "Electrical",
    description: "Wiring, switches, fans, inverters, MCB & shock fixes.",
    icon: "zap",
    color: "#d9a441",
    displayOrder: 2,
  },
  {
    slug: "cleaning",
    label: "Home Cleaning",
    description: "Deep clean, kitchen, bath, post-renovation cleanups.",
    icon: "sparkles",
    color: "#7a9b6a",
    displayOrder: 3,
  },
  {
    slug: "ac_repair",
    label: "AC Service & Repair",
    description: "Service, gas refill, installation and breakdown fixes.",
    icon: "wind",
    color: "#5a9bb0",
    displayOrder: 4,
  },
];

type SeedProvider = {
  id: string;
  name: string;
  shopName: string;
  category: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  lat: number;
  lng: number;
  hourlyRate: number;
  availability: "available" | "busy" | "offline";
  servicesCompleted: number;
  verified: boolean;
  profileImage: string;
  shopAddress: string;
  bio: string;
  tagline: string;
  completionRate: number;
  onTimeRate: number;
  responseTimeMinutes: number;
  gallery: string[];
  services: { name: string; price: number; unit: string }[];
};

const providers: SeedProvider[] = [
  // PLUMBING (3)
  {
    id: "p_suresh_reddy",
    name: "Suresh Reddy",
    shopName: "Reddy Plumbing Works",
    category: "plumbing",
    experienceYears: 14,
    rating: 4.8,
    reviewCount: 312,
    lat: 12.9756,
    lng: 77.6431,
    hourlyRate: 450,
    availability: "available",
    servicesCompleted: 1180,
    verified: true,
    profileImage: "/providers/p_suresh_reddy.png",
    shopAddress: "100 Feet Road, Indira Nagar 1st Stage",
    bio: "Veteran plumber serving Indira Nagar for 14 years. Specialises in leak detection, geyser installs and bathroom retrofits. Brings own tools and parts.",
    tagline: "Quick fixes, lasting work",
    completionRate: 0.98,
    onTimeRate: 0.95,
    responseTimeMinutes: 12,
    gallery: ["/providers/p_suresh_reddy.png"],
    services: [
      { name: "Tap repair / replacement", price: 350, unit: "per tap" },
      { name: "Leak detection visit", price: 450, unit: "per visit" },
      { name: "Geyser install", price: 1200, unit: "per unit" },
      { name: "Drain unclog", price: 600, unit: "per drain" },
    ],
  },
  {
    id: "p_mohan_patel",
    name: "Mohan Patel",
    shopName: "Patel Pipe Services",
    category: "plumbing",
    experienceYears: 9,
    rating: 4.6,
    reviewCount: 184,
    lat: 12.9821,
    lng: 77.638,
    hourlyRate: 400,
    availability: "available",
    servicesCompleted: 740,
    verified: true,
    profileImage: "/providers/p_mohan_patel.png",
    shopAddress: "12th Main, HAL 2nd Stage",
    bio: "Honest, fair pricing on pipe replacements and bathroom fittings. Carries CPVC, copper and brass on the van.",
    tagline: "Transparent rates, no surprises",
    completionRate: 0.96,
    onTimeRate: 0.91,
    responseTimeMinutes: 18,
    gallery: ["/providers/p_mohan_patel.png"],
    services: [
      { name: "Pipe leak fix", price: 500, unit: "per joint" },
      { name: "Bathroom fitting", price: 1500, unit: "per fixture" },
      { name: "Toilet flush repair", price: 400, unit: "per visit" },
    ],
  },
  {
    id: "p_priya_iyer",
    name: "Priya Iyer",
    shopName: "Iyer Smart Plumbers",
    category: "plumbing",
    experienceYears: 7,
    rating: 4.9,
    reviewCount: 256,
    lat: 12.9709,
    lng: 77.6452,
    hourlyRate: 520,
    availability: "busy",
    servicesCompleted: 690,
    verified: true,
    profileImage: "/providers/p_priya_iyer.png",
    shopAddress: "CMH Road, Indira Nagar",
    bio: "Female-led plumbing crew comfortable in apartments and gated societies. Strong on smart plumbing (sensor taps, water purifiers).",
    tagline: "Premium plumbing, polished finish",
    completionRate: 0.99,
    onTimeRate: 0.97,
    responseTimeMinutes: 22,
    gallery: ["/providers/p_priya_iyer.png"],
    services: [
      { name: "Water purifier service", price: 700, unit: "per unit" },
      { name: "Sensor tap install", price: 1800, unit: "per tap" },
      { name: "Concealed leak fix", price: 1400, unit: "per visit" },
    ],
  },
  // ELECTRICAL (3)
  {
    id: "p_karthik_rao",
    name: "Karthik Rao",
    shopName: "Rao Electricals",
    category: "electrical",
    experienceYears: 11,
    rating: 4.7,
    reviewCount: 268,
    lat: 12.9803,
    lng: 77.6395,
    hourlyRate: 480,
    availability: "available",
    servicesCompleted: 980,
    verified: true,
    profileImage: "/providers/p_karthik_rao.png",
    shopAddress: "80 Feet Road, Defence Colony",
    bio: "Licensed electrician handling everything from MCB trips to inverter installs. Strong on safety and load balancing.",
    tagline: "Safe wiring, on time",
    completionRate: 0.97,
    onTimeRate: 0.94,
    responseTimeMinutes: 14,
    gallery: ["/providers/p_karthik_rao.png"],
    services: [
      { name: "Switch / socket replace", price: 250, unit: "per point" },
      { name: "Fan install", price: 450, unit: "per fan" },
      { name: "MCB / fuse fix", price: 600, unit: "per visit" },
      { name: "Inverter install", price: 1800, unit: "per unit" },
    ],
  },
  {
    id: "p_anitha_kumari",
    name: "Anitha Kumari",
    shopName: "Spark Power Solutions",
    category: "electrical",
    experienceYears: 8,
    rating: 4.8,
    reviewCount: 201,
    lat: 12.9762,
    lng: 77.6361,
    hourlyRate: 510,
    availability: "available",
    servicesCompleted: 720,
    verified: true,
    profileImage: "/providers/p_anitha_kumari.png",
    shopAddress: "Kensington Road, Ulsoor",
    bio: "Specialises in modular wiring, LED retrofits and home automation. Detailed quotation before any work begins.",
    tagline: "Modern wiring done right",
    completionRate: 0.98,
    onTimeRate: 0.96,
    responseTimeMinutes: 16,
    gallery: ["/providers/p_anitha_kumari.png"],
    services: [
      { name: "LED panel install", price: 350, unit: "per light" },
      { name: "Smart switch setup", price: 1200, unit: "per board" },
      { name: "Full-house wiring audit", price: 1500, unit: "per visit" },
    ],
  },
  {
    id: "p_mahesh_gupta",
    name: "Mahesh Gupta",
    shopName: "Gupta Wiring Co.",
    category: "electrical",
    experienceYears: 18,
    rating: 4.5,
    reviewCount: 412,
    lat: 12.9851,
    lng: 77.6478,
    hourlyRate: 380,
    availability: "busy",
    servicesCompleted: 1620,
    verified: true,
    profileImage: "/providers/p_mahesh_gupta.png",
    shopAddress: "Old Madras Road, Byappanahalli",
    bio: "18 years of practical wiring experience. Best value for everyday switch, fan and shock-fix issues.",
    tagline: "Old-school skill, fair price",
    completionRate: 0.94,
    onTimeRate: 0.88,
    responseTimeMinutes: 25,
    gallery: ["/providers/p_mahesh_gupta.png"],
    services: [
      { name: "Switch repair", price: 200, unit: "per point" },
      { name: "Fan repair", price: 400, unit: "per fan" },
      { name: "Shock troubleshoot", price: 500, unit: "per visit" },
    ],
  },
  // CLEANING (3)
  {
    id: "p_lakshmi_devi",
    name: "Lakshmi Devi",
    shopName: "Sparkle Home Cleaners",
    category: "cleaning",
    experienceYears: 10,
    rating: 4.9,
    reviewCount: 489,
    lat: 12.9744,
    lng: 77.6422,
    hourlyRate: 1800,
    availability: "available",
    servicesCompleted: 1840,
    verified: true,
    profileImage: "/providers/p_lakshmi_devi.png",
    shopAddress: "12th Cross, Indira Nagar",
    bio: "Family-run cleaning crew of 4. Eco-friendly products, deep-clean specialists. 30-day spotless guarantee.",
    tagline: "Spotless, every time",
    completionRate: 0.99,
    onTimeRate: 0.98,
    responseTimeMinutes: 20,
    gallery: ["/providers/p_lakshmi_devi.png"],
    services: [
      { name: "2BHK deep clean", price: 2800, unit: "per visit" },
      { name: "Kitchen deep clean", price: 1400, unit: "per kitchen" },
      { name: "Bathroom deep clean", price: 700, unit: "per bath" },
      { name: "Sofa shampoo", price: 1200, unit: "per sofa" },
    ],
  },
  {
    id: "p_ravi_kumar",
    name: "Ravi Kumar",
    shopName: "Fresh Touch Services",
    category: "cleaning",
    experienceYears: 6,
    rating: 4.7,
    reviewCount: 218,
    lat: 12.9788,
    lng: 77.6389,
    hourlyRate: 1500,
    availability: "available",
    servicesCompleted: 540,
    verified: true,
    profileImage: "/providers/p_ravi_kumar.png",
    shopAddress: "5th Main, HAL 3rd Stage",
    bio: "Fast, reliable team for routine cleaning, balcony and post-party cleanups. Same-day available.",
    tagline: "Clean today, not tomorrow",
    completionRate: 0.96,
    onTimeRate: 0.93,
    responseTimeMinutes: 30,
    gallery: ["/providers/p_ravi_kumar.png"],
    services: [
      { name: "Standard 2BHK clean", price: 1500, unit: "per visit" },
      { name: "Balcony / utility clean", price: 600, unit: "per area" },
      { name: "Post-party clean", price: 1800, unit: "per visit" },
    ],
  },
  {
    id: "p_nisha_begum",
    name: "Nisha Begum",
    shopName: "Crystal Clean Crew",
    category: "cleaning",
    experienceYears: 5,
    rating: 4.6,
    reviewCount: 142,
    lat: 12.9692,
    lng: 77.6471,
    hourlyRate: 1300,
    availability: "available",
    servicesCompleted: 410,
    verified: false,
    profileImage: "/providers/p_nisha_begum.png",
    shopAddress: "Dodda Banaswadi Main Road",
    bio: "Budget-friendly cleaning for studios and 1BHKs. New on Nearby but already loved for being thorough and polite.",
    tagline: "Affordable, thorough, friendly",
    completionRate: 0.93,
    onTimeRate: 0.9,
    responseTimeMinutes: 35,
    gallery: ["/providers/p_nisha_begum.png"],
    services: [
      { name: "1BHK clean", price: 1200, unit: "per visit" },
      { name: "Studio clean", price: 900, unit: "per visit" },
      { name: "Window clean", price: 500, unit: "per visit" },
    ],
  },
  // AC REPAIR (1)
  {
    id: "p_vinay_shetty",
    name: "Vinay Shetty",
    shopName: "Cool Comfort AC Care",
    category: "ac_repair",
    experienceYears: 12,
    rating: 4.8,
    reviewCount: 298,
    lat: 12.978,
    lng: 77.642,
    hourlyRate: 800,
    availability: "available",
    servicesCompleted: 1120,
    verified: true,
    profileImage: "/providers/p_vinay_shetty.png",
    shopAddress: "100 Feet Road, Indira Nagar",
    bio: "AC service specialist for split, window and cassette units. Brand-agnostic. Honest about when a part actually needs replacing.",
    tagline: "Cool homes, no upsell",
    completionRate: 0.98,
    onTimeRate: 0.96,
    responseTimeMinutes: 18,
    gallery: ["/providers/p_vinay_shetty.png"],
    services: [
      { name: "Standard AC service", price: 700, unit: "per AC" },
      { name: "Gas top-up (R32)", price: 2200, unit: "per AC" },
      { name: "Split AC install", price: 2800, unit: "per AC" },
      { name: "Breakdown diagnosis", price: 500, unit: "per visit" },
    ],
  },
];

const reviewSeeds: { providerId: string; comment: string; rating: number; service: string; daysAgo: number; customer: string }[] = [
  { providerId: "p_suresh_reddy", rating: 5, comment: "Sorted my kitchen sink leak in 30 minutes. Showed me exactly what was wrong.", service: "Leak detection visit", daysAgo: 2, customer: "Rohan M." },
  { providerId: "p_suresh_reddy", rating: 5, comment: "Geyser install was clean and tested before he left. Recommended.", service: "Geyser install", daysAgo: 8, customer: "Aarti S." },
  { providerId: "p_suresh_reddy", rating: 4, comment: "Slightly delayed but the work itself was solid.", service: "Tap repair", daysAgo: 18, customer: "Vivek N." },
  { providerId: "p_mohan_patel", rating: 5, comment: "Replaced bathroom fittings without breaking the budget.", service: "Bathroom fitting", daysAgo: 5, customer: "Sneha K." },
  { providerId: "p_mohan_patel", rating: 4, comment: "Good fix, took photos before and after which I appreciated.", service: "Pipe leak fix", daysAgo: 12, customer: "Anand R." },
  { providerId: "p_priya_iyer", rating: 5, comment: "Installed a sensor tap perfectly. Very professional crew.", service: "Sensor tap install", daysAgo: 3, customer: "Meera J." },
  { providerId: "p_priya_iyer", rating: 5, comment: "Solved a wall leak no one else could. Worth the higher rate.", service: "Concealed leak fix", daysAgo: 9, customer: "Karan B." },
  { providerId: "p_karthik_rao", rating: 5, comment: "Fixed our nightly trip in one visit. Explained the cause.", service: "MCB / fuse fix", daysAgo: 4, customer: "Tara P." },
  { providerId: "p_karthik_rao", rating: 5, comment: "Inverter install was tidy with proper labels on the wires.", service: "Inverter install", daysAgo: 14, customer: "Faiz A." },
  { providerId: "p_anitha_kumari", rating: 5, comment: "Did a full LED retrofit beautifully. Spotless after.", service: "LED panel install", daysAgo: 6, customer: "Divya G." },
  { providerId: "p_anitha_kumari", rating: 4, comment: "Smart switch board works great, took longer than expected.", service: "Smart switch setup", daysAgo: 20, customer: "Akash P." },
  { providerId: "p_mahesh_gupta", rating: 5, comment: "Old-school plumber-electrician energy. Just gets it done.", service: "Switch repair", daysAgo: 7, customer: "Latha S." },
  { providerId: "p_mahesh_gupta", rating: 4, comment: "Fair price, slightly late but called ahead.", service: "Fan repair", daysAgo: 16, customer: "Sandeep M." },
  { providerId: "p_lakshmi_devi", rating: 5, comment: "Best deep clean we've ever had. Kitchen looks brand new.", service: "Kitchen deep clean", daysAgo: 1, customer: "Reema D." },
  { providerId: "p_lakshmi_devi", rating: 5, comment: "Sofa shampoo brought our 4-year-old couch back to life.", service: "Sofa shampoo", daysAgo: 11, customer: "Rahul B." },
  { providerId: "p_ravi_kumar", rating: 5, comment: "Came same day after Holi party. Saved us.", service: "Post-party clean", daysAgo: 3, customer: "Nikhil T." },
  { providerId: "p_ravi_kumar", rating: 4, comment: "Quick and affordable, would book again.", service: "Standard 2BHK clean", daysAgo: 10, customer: "Pallavi K." },
  { providerId: "p_nisha_begum", rating: 5, comment: "Very thorough, polite team. New favorite.", service: "1BHK clean", daysAgo: 4, customer: "Akhil R." },
  { providerId: "p_nisha_begum", rating: 4, comment: "Good value for the price. Took her time, very careful.", service: "Studio clean", daysAgo: 12, customer: "Pooja N." },
  { providerId: "p_vinay_shetty", rating: 5, comment: "Honest diagnosis. Said gas was fine, only fan motor needed cleaning.", service: "Breakdown diagnosis", daysAgo: 2, customer: "Suraj V." },
  { providerId: "p_vinay_shetty", rating: 5, comment: "Annual service done well. Cooling improved noticeably.", service: "Standard AC service", daysAgo: 17, customer: "Ishaan G." },
  { providerId: "p_vinay_shetty", rating: 4, comment: "Gas top-up was on the higher side but cooling is back.", service: "Gas top-up (R32)", daysAgo: 26, customer: "Anjali M." },
];

async function seed() {
  console.log("Clearing existing data…");
  await db.delete(reviewsTable);
  await db.delete(quotesTable);
  await db.delete(bookingsTable);
  await db.delete(requestsTable);
  await db.delete(favoritesTable);
  await db.delete(providersTable);
  await db.delete(categoriesTable);

  console.log("Inserting categories…");
  await db.insert(categoriesTable).values(categories);

  console.log("Inserting providers…");
  await db.insert(providersTable).values(providers);

  console.log("Inserting reviews…");
  const now = Date.now();
  await db.insert(reviewsTable).values(
    reviewSeeds.map((r, i) => ({
      id: id("rv", i + 1),
      providerId: r.providerId,
      bookingId: null,
      customerName: r.customer,
      rating: r.rating,
      comment: r.comment,
      serviceLabel: r.service,
      createdAt: new Date(now - r.daysAgo * 24 * 60 * 60 * 1000),
    })),
  );

  console.log("Inserting bookings (history) for Aanya…");
  // 4 historical / upcoming bookings for Aanya
  const bookingHistory: Array<{
    title: string;
    providerId: string;
    category: string;
    daysOffset: number; // negative = past, positive = future
    status: "scheduled" | "in_progress" | "completed" | "cancelled";
    price: number;
    eta: number;
  }> = [
    {
      title: "Annual AC service for both bedrooms",
      providerId: "p_vinay_shetty",
      category: "ac_repair",
      daysOffset: -32,
      status: "completed",
      price: 1400,
      eta: 25,
    },
    {
      title: "Kitchen sink leak fix",
      providerId: "p_suresh_reddy",
      category: "plumbing",
      daysOffset: -14,
      status: "completed",
      price: 450,
      eta: 18,
    },
    {
      title: "Deep clean before in-laws visit",
      providerId: "p_lakshmi_devi",
      category: "cleaning",
      daysOffset: -6,
      status: "completed",
      price: 2800,
      eta: 30,
    },
    {
      title: "Replace tripping MCB in living room",
      providerId: "p_karthik_rao",
      category: "electrical",
      daysOffset: 1, // tomorrow
      status: "scheduled",
      price: 600,
      eta: 22,
    },
  ];

  await db.insert(bookingsTable).values(
    bookingHistory.map((b, i) => {
      const scheduledAt = new Date(now + b.daysOffset * 24 * 60 * 60 * 1000);
      const createdAt = new Date(scheduledAt.getTime() - 2 * 60 * 60 * 1000);
      return {
        id: id("bk", i + 1),
        customerName: CURRENT_CUSTOMER,
        providerId: b.providerId,
        category: b.category,
        status: b.status,
        scheduledAt,
        createdAt,
        price: b.price,
        address: CUSTOMER_ADDRESS,
        etaMinutes: b.eta,
        title: b.title,
        requestId: null,
        paymentMethod: "UPI",
        notes: null,
      };
    }),
  );

  // Reviews from Aanya for completed bookings
  console.log("Adding Aanya reviews on completed bookings…");
  await db.insert(reviewsTable).values([
    {
      id: id("aanya_rv", 1),
      providerId: "p_vinay_shetty",
      bookingId: id("bk", 1),
      customerName: CURRENT_CUSTOMER,
      rating: 5,
      comment: "Vinay was honest about what was needed. AC has been cooling great since.",
      serviceLabel: "Annual AC service for both bedrooms",
      createdAt: new Date(now - 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: id("aanya_rv", 2),
      providerId: "p_suresh_reddy",
      bookingId: id("bk", 2),
      customerName: CURRENT_CUSTOMER,
      rating: 5,
      comment: "Quick fix, fair price. Will call again for future plumbing needs.",
      serviceLabel: "Kitchen sink leak fix",
      createdAt: new Date(now - 13 * 24 * 60 * 60 * 1000),
    },
    {
      id: id("aanya_rv", 3),
      providerId: "p_lakshmi_devi",
      bookingId: id("bk", 3),
      customerName: CURRENT_CUSTOMER,
      rating: 5,
      comment: "House looked spotless. Even the in-laws were impressed.",
      serviceLabel: "Deep clean before in-laws visit",
      createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log("Inserting an open service request with quotes…");
  const openReqId = id("req", 1);
  const openCreated = new Date(now - 3 * 60 * 60 * 1000);
  await db.insert(requestsTable).values({
    id: openReqId,
    customerName: CURRENT_CUSTOMER,
    category: "plumbing",
    title: "Slow drain in master bathroom + shower head leaking",
    description:
      "The shower head has been dripping all week and the floor drain in the master bathroom is draining very slowly. Would like both fixed in one visit.",
    urgency: "today",
    status: "quoted",
    createdAt: openCreated,
    mediaUrls: [],
    address: CUSTOMER_ADDRESS,
    budgetHint: "Hoping to keep it under ₹1500",
  });

  // 3 quotes for this open plumbing request
  await db.insert(quotesTable).values([
    {
      id: id("qt", 1),
      requestId: openReqId,
      providerId: "p_suresh_reddy",
      price: 850,
      etaMinutes: 25,
      message: "Can be there in 25 mins. Both fixes together — parts included.",
      createdAt: new Date(openCreated.getTime() + 6 * 60 * 1000),
    },
    {
      id: id("qt", 2),
      requestId: openReqId,
      providerId: "p_mohan_patel",
      price: 1100,
      etaMinutes: 35,
      message: "Will bring CPVC and a new shower head. Workmanship guaranteed 30 days.",
      createdAt: new Date(openCreated.getTime() + 18 * 60 * 1000),
    },
    {
      id: id("qt", 3),
      requestId: openReqId,
      providerId: "p_priya_iyer",
      price: 1350,
      etaMinutes: 50,
      message: "Currently finishing a job nearby — can come right after with full kit.",
      createdAt: new Date(openCreated.getTime() + 32 * 60 * 1000),
    },
  ]);

  console.log("Adding favorites for Aanya…");
  await db.insert(favoritesTable).values([
    { customerName: CURRENT_CUSTOMER, providerId: "p_vinay_shetty", addedAt: new Date(now - 30 * 24 * 60 * 60 * 1000) },
    { customerName: CURRENT_CUSTOMER, providerId: "p_lakshmi_devi", addedAt: new Date(now - 5 * 24 * 60 * 60 * 1000) },
    { customerName: CURRENT_CUSTOMER, providerId: "p_karthik_rao", addedAt: new Date(now - 1 * 24 * 60 * 60 * 1000) },
  ]);

  console.log("Done seeding.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
