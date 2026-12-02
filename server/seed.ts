/**
 * First-run content seed.
 *
 * Runs on boot and only writes when the database is empty, so admin edits are
 * never overwritten by later deploys.
 */
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  adminUsers, services, portfolio, testimonials, faqs, stats, processSteps,
  heroSections, pageSections, siteSettings, navigationItems, footerSections,
  socialLinks, pricingPlans, productionServices,
} from "../drizzle/schema";

const ADMIN_USERNAME = process.env.SEED_ADMIN_USERNAME || "pixelbloomadmin";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Bloom-MAR9ilibBP!";

async function count(table: string): Promise<number> {
  const db = await getDb();
  if (!db) return -1;
  const res: any = await db.execute(sql.raw(`SELECT COUNT(*)::int AS n FROM ${table}`));
  return res.rows?.[0]?.n ?? 0;
}


type BookingSeed = {
  name: string; slug: string; associatedService: string; priceGHS: number; priceUSD: number;
  unit?: string; duration?: string; description: string; features: string[];
  requiresTime?: boolean; popular?: boolean; isCustom?: boolean; sortOrder: number;
};

const BOOKING_PACKAGES: BookingSeed[] = [
  // ---- Photography -------------------------------------------------------
  { name: "Photography Studio Rental", slug: "photo-studio-rental", associatedService: "Photography", priceGHS: 300, priceUSD: 25, unit: "per hour", duration: "1 hour minimum", description: "Professional studio space for your shoots", features: ["Professional lighting setup", "Backdrops available"], requiresTime: true, sortOrder: 10 },
  { name: "Brand / Personal Branding Shoot", slug: "brand-personal-shoot", associatedService: "Photography", priceGHS: 2000, priceUSD: 170, description: "Studio or location shoot", features: ["10 edited images", "Studio or location options"], popular: true, sortOrder: 20 },
  { name: "Product Photography", slug: "product-photography", associatedService: "Photography", priceGHS: 2500, priceUSD: 210, description: "Professional product shots", features: ["Up to 8 products", "Clean or styled shots"], popular: true, sortOrder: 30 },
  { name: "Corporate / Business Portraits", slug: "corporate-portraits", associatedService: "Photography", priceGHS: 1500, priceUSD: 125, description: "Professional headshots and team photos", features: ["1–5 people", "3 edits per person"], sortOrder: 40 },
  { name: "Fashion / Editorial Shoot", slug: "fashion-editorial", associatedService: "Photography", priceGHS: 3000, priceUSD: 250, description: "Creative fashion photography", features: ["Creative direction included", "Professional styling guidance"], sortOrder: 50 },
  { name: "Event Photography", slug: "event-photography", associatedService: "Photography", priceGHS: 2500, priceUSD: 210, description: "Capture your special moments", features: ["2–4 hours coverage", "Edited gallery delivery"], popular: true, sortOrder: 60 },
  { name: "Custom Photography Order", slug: "custom-photography", associatedService: "Photography", priceGHS: 0, priceUSD: 0, description: "Have a unique project? Let's discuss your custom needs", features: ["Tailored to your requirements", "Flexible pricing and packages"], isCustom: true, sortOrder: 70 },

  // ---- Video Production --------------------------------------------------
  { name: "Video Studio Rental", slug: "video-studio-rental", associatedService: "Video Production", priceGHS: 500, priceUSD: 45, unit: "per hour", duration: "1 hour minimum", description: "Fully equipped video production space", features: ["Lighting setup", "Backdrop & basic grip"], requiresTime: true, sortOrder: 110 },
  { name: "Brand Story Video", slug: "brand-story-video", associatedService: "Video Production", priceGHS: 4500, priceUSD: 375, description: "60–90 seconds professional brand video", features: ["Concept, filming & editing", "Professional storytelling"], popular: true, sortOrder: 120 },
  { name: "Social Media Reels Package", slug: "social-media-reels", associatedService: "Video Production", priceGHS: 2500, priceUSD: 210, description: "3 reels (30–45 sec each)", features: ["Platform-optimized content", "Additional reel: GHS 800"], popular: true, sortOrder: 130 },
  { name: "Product Commercial Video", slug: "product-commercial", associatedService: "Video Production", priceGHS: 3500, priceUSD: 290, description: "Studio or lifestyle shoot", features: ["Professional production", "Fully edited delivery"], sortOrder: 140 },
  { name: "Event Video Coverage", slug: "event-video", associatedService: "Video Production", priceGHS: 3500, priceUSD: 290, description: "Professional event documentation", features: ["Highlight recap (2–3 min)", "Full coverage available"], sortOrder: 150 },
  { name: "Custom Video Order", slug: "custom-video", associatedService: "Video Production", priceGHS: 0, priceUSD: 0, description: "Have a unique project? Let's discuss your custom needs", features: ["Tailored to your requirements", "Flexible pricing and packages"], isCustom: true, sortOrder: 160 },

  // ---- Add-ons -----------------------------------------------------------
  { name: "Extra edited photo", slug: "extra-photo", associatedService: "Add-Ons", priceGHS: 120, priceUSD: 10, unit: "per image", description: "Add another retouched image to your gallery", features: [], sortOrder: 210 },
  { name: "Additional filming hour", slug: "extra-filming", associatedService: "Add-Ons", priceGHS: 900, priceUSD: 75, unit: "per hour", description: "Extend a video shoot by an hour", features: [], sortOrder: 220 },
  { name: "Creative direction & concept development", slug: "creative-direction", associatedService: "Add-Ons", priceGHS: 1200, priceUSD: 100, unit: "from", description: "Concept, moodboard and on-set direction", features: [], sortOrder: 230 },
  { name: "Location scouting & logistics", slug: "location-scouting", associatedService: "Add-Ons", priceGHS: 800, priceUSD: 65, unit: "from", description: "We find and secure the right location", features: [], sortOrder: 240 },
];

/**
 * Keeps the Production Hub's booking packages in sync with the site.
 * Runs on every boot:
 *  - retires the legacy placeholder packages (including music/audio, which moves to its own company)
 *  - hides the Music & Audio service and its studio imagery
 *  - fills production_services with the current package list the first time it is empty
 * Content edited in the admin panel afterwards is never overwritten.
 */
export async function seedBookingPackages(db: any): Promise<void> {
  const cleanup = [
    `DELETE FROM production_services WHERE slug IS NULL`,
    `UPDATE services SET active = false WHERE slug = 'music-audio'`,
    `UPDATE navigation_items SET is_active = false WHERE href IN ('/audio-tracks','/music')`,
  ];
  for (const statement of cleanup) {
    try {
      await db.execute(sql.raw(statement));
    } catch (error) {
      console.error("[Seed] cleanup skipped:", statement, (error as Error).message);
    }
  }

  const existing = await db.execute(sql.raw(`SELECT COUNT(*)::int AS n FROM production_services`));
  if ((existing.rows?.[0]?.n ?? 0) > 0) return;

  await db.insert(productionServices).values(
    BOOKING_PACKAGES.map((p) => ({
      name: p.name,
      slug: p.slug,
      associatedService: p.associatedService,
      description: p.description,
      priceGHS: p.priceGHS,
      priceUSD: p.priceUSD,
      unit: p.unit ?? null,
      duration: p.duration ?? null,
      requiresTime: p.requiresTime ?? false,
      popular: p.popular ?? false,
      isCustom: p.isCustom ?? false,
      features: JSON.stringify(p.features),
      active: true,
      sortOrder: p.sortOrder,
    }))
  );
  console.log(`[Seed] ${BOOKING_PACKAGES.length} booking packages seeded`);
}

export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Seed] No database configured, skipping seed");
    return;
  }

  // ---- Admin user ------------------------------------------------------
  if ((await count("admin_users")) === 0) {
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.insert(adminUsers).values({
      username: ADMIN_USERNAME,
      password,
      email: "info@pixelbloomltd.com",
      role: "admin",
      active: true,
    });
    console.log(`[Seed] Admin user created: ${ADMIN_USERNAME}`);
  }

  await seedBookingPackages(db).catch((e) => console.error("[Seed] booking packages", e));

  if ((await count("portfolio")) > 0) {
    console.log("[Seed] Content already present, nothing to do");
    return;
  }
  console.log("[Seed] Seeding Pixel Bloom content...");

  // ---- Services --------------------------------------------------------
  await db.insert(services).values([
    {
      title: "Creative Production", slug: "creative-production", icon: "Camera",
      description: "High-end commercial video, photography and post-production that tells your brand story with cinematic quality — from concept and casting to colour grade and delivery.",
      features: JSON.stringify(["Commercial video production", "Product & brand photography", "Studio and on-location shoots", "Editing, colour grade & motion graphics"]),
      image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&h=800&fit=crop",
      active: true, sortOrder: 1,
    },
    {
      title: "Brand Strategy", slug: "brand-strategy", icon: "Compass",
      description: "Positioning, messaging and identity work that makes your brand impossible to confuse with anyone else. We build the strategy before we build the look.",
      features: JSON.stringify(["Brand positioning & messaging", "Visual identity systems", "Naming & brand architecture", "Go-to-market planning"]),
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop",
      active: true, sortOrder: 2,
    },
    {
      title: "Digital Marketing", slug: "digital-marketing", icon: "TrendingUp",
      description: "Data-driven campaigns across paid media, SEO, email and CRM — measured against revenue, not vanity metrics.",
      features: JSON.stringify(["Paid social & search campaigns", "SEO and content strategy", "Email & CRM automation", "Analytics, attribution & reporting"]),
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=800&fit=crop",
      active: true, sortOrder: 3,
    },
    {
      title: "Social Media", slug: "social-media", icon: "Share2",
      description: "Always-on content and community management that keeps your brand in the feed and in the conversation, with a content engine built for volume.",
      features: JSON.stringify(["Content calendars & production", "Community management", "Creator & influencer collaborations", "Livestream and VOD series"]),
      image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1200&h=800&fit=crop",
      active: true, sortOrder: 4,
    },
    {
      title: "Web Design & Development", slug: "web-design", icon: "Monitor",
      description: "Sites and digital experiences designed to convert — fast, accessible, and built on a CMS your team can actually update.",
      features: JSON.stringify(["UX/UI design", "Web development & CMS", "E-commerce & funnels", "Conversion rate optimisation"]),
      image: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&h=800&fit=crop",
      active: true, sortOrder: 5,
    },
  ]);

  // ---- Portfolio -------------------------------------------------------
  await db.insert(portfolio).values([
    {
      title: "Lumina Fashion Week", category: "Video Production", client: "Lumina Atelier", year: "2026",
      description: "A cinematic campaign film for Accra's most anticipated runway week — shot across three days, edited in 72 hours and released as a nine-part social series.",
      image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Film", "Fashion", "Social"]),
      featured: true, showOnHomepage: true, sortOrder: 1,
    },
    {
      title: "Quantum X Launch", category: "Brand Strategy", client: "Quantum X", year: "2026",
      description: "Full brand identity and go-to-market for a fintech launch: naming, visual system, launch film and a 90-day acquisition campaign.",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Identity", "Launch", "Fintech"]),
      featured: true, showOnHomepage: true, sortOrder: 2,
    },
    {
      title: "Solstice Lifestyle", category: "Digital Marketing", client: "Solstice", year: "2025",
      description: "Multi-platform always-on campaign built around authentic stories — 4.2M organic views and a 38% lift in direct-to-site traffic.",
      image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Paid Social", "Content", "Analytics"]),
      featured: true, showOnHomepage: true, sortOrder: 3,
    },
    {
      title: "Kente Modern Product Set", category: "Product Photography", client: "Kente Modern", year: "2026",
      description: "A 60-shot product library for a heritage textile brand moving online — studio lighting tuned to catch the weave and colour of every bolt.",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Product", "Studio", "E-commerce"]),
      featured: false, showOnHomepage: false, sortOrder: 4,
    },
    {
      title: "Asante Executive Portraits", category: "Brand Photography", client: "Asante Group", year: "2025",
      description: "Corporate portrait system for a 40-person leadership team — consistent lighting, wardrobe guidance and retouching across four locations.",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Portrait", "Corporate"]),
      featured: false, showOnHomepage: false, sortOrder: 5,
    },
    {
      title: "Zuri Coffee Identity", category: "Logo Design", client: "Zuri Coffee Co.", year: "2025",
      description: "Logo, packaging and café signage for a specialty roaster expanding from one shop to five — built to work on a cup sleeve and a billboard.",
      image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&h=800&fit=crop",
      tags: JSON.stringify(["Identity", "Packaging"]),
      featured: false, showOnHomepage: false, sortOrder: 6,
    },
  ]);

  // ---- Testimonials ----------------------------------------------------
  await db.insert(testimonials).values([
    { name: "Ama Boateng", role: "Marketing Director", company: "Solstice", content: "Pixel Bloom understood our brand faster than agencies we'd worked with for years. The campaign did numbers we hadn't seen before, and the reporting told us exactly why.", rating: 5, project: "Solstice Lifestyle", active: true, sortOrder: 1 },
    { name: "Kwame Mensah", role: "Founder", company: "Quantum X", content: "They built the brand, the launch film and the acquisition engine in one team. One point of contact, no hand-offs, no excuses.", rating: 5, project: "Quantum X Launch", active: true, sortOrder: 2 },
    { name: "Nana Adjei", role: "Creative Lead", company: "Lumina Atelier", content: "The fashion week film was shot, cut and released in four days without a drop in quality. That's a production partner who actually keeps up with us.", rating: 5, project: "Lumina Fashion Week", active: true, sortOrder: 3 },
    { name: "Efua Owusu", role: "Head of Brand", company: "Kente Modern", content: "Our product photography finally looks like the product. Sales on the new site jumped within the first month of launch.", rating: 5, project: "Kente Modern Product Set", active: true, sortOrder: 4 },
  ]);

  // ---- FAQs ------------------------------------------------------------
  await db.insert(faqs).values([
    { question: "What services does Pixel Bloom offer?", answer: "We offer brand photography, video production, digital marketing, social media management, web design, brand strategy and studio bookings at our Production Hub in Accra.", category: "General", pageSlug: "home", sortOrder: 1, isActive: true },
    { question: "Where is Pixel Bloom located?", answer: "We're based at K. Asante Avenue, Westland, Accra, Ghana, and work with clients across West Africa and internationally.", category: "General", pageSlug: "home", sortOrder: 2, isActive: true },
    { question: "How do I book a session with Pixel Bloom?", answer: "Book through our Production Hub page for studio sessions, or use the contact form for campaigns, brand and marketing projects. We'll confirm availability within one business day.", category: "Booking", pageSlug: "home", sortOrder: 3, isActive: true },
    { question: "What is the BLOOM Framework?", answer: "BLOOM is our brand storytelling method: Break the pattern, Locate the pain, Offer reframing, Optimise identity, Move to action. Every project we take on runs through it.", category: "Process", pageSlug: "home", sortOrder: 4, isActive: true },
    { question: "How long does a typical project take?", answer: "A brand identity runs 4–6 weeks. A production shoot is typically 2–3 weeks from brief to delivery. Always-on marketing retainers start within two weeks of kickoff.", category: "Process", pageSlug: "home", sortOrder: 5, isActive: true },
    { question: "What is your pricing structure?", answer: "Brand and strategy projects are flat-rate, typically $10–30k. Content packages run $5–20k per month. Growth retainers start at $4k per month plus a share of ad spend. Studio bookings are priced per session on the Production Hub.", category: "Pricing", pageSlug: "home", sortOrder: 6, isActive: true },
    { question: "Do you work with businesses of all sizes?", answer: "Yes. We work with funded startups, established SMEs and larger corporate brands. The scope changes; the standard doesn't.", category: "General", pageSlug: "home", sortOrder: 7, isActive: true },
    { question: "What makes Pixel Bloom different?", answer: "Most agencies are either a production house or a marketing team. We're both under one roof, so the content that gets made is the content the strategy needs. Be Different is not a slogan — it's the brief.", category: "General", pageSlug: "home", sortOrder: 8, isActive: true },
  ]);

  // ---- Stats -----------------------------------------------------------
  await db.insert(stats).values([
    { label: "Projects Delivered", value: "150", suffix: "+", iconName: "Briefcase", pageSlug: "home", sortOrder: 1, isActive: true },
    { label: "Brands Grown", value: "40", suffix: "+", iconName: "Users", pageSlug: "home", sortOrder: 2, isActive: true },
    { label: "Campaign Views", value: "12", suffix: "M", iconName: "Eye", pageSlug: "home", sortOrder: 3, isActive: true },
    { label: "Years In Accra", value: "8", suffix: "", iconName: "Award", pageSlug: "home", sortOrder: 4, isActive: true },
  ]);

  // ---- Process steps (BLOOM) -------------------------------------------
  await db.insert(processSteps).values([
    { pageSlug: "home", title: "Break the Pattern", description: "We start by finding what everyone in your category is already doing — then plan the exit.", iconName: "Zap", sortOrder: 1, isActive: true },
    { pageSlug: "home", title: "Locate the Pain", description: "Research into what your customers actually struggle with, not what a deck says they want.", iconName: "Search", sortOrder: 2, isActive: true },
    { pageSlug: "home", title: "Offer Reframing", description: "The message that makes your solution feel like the obvious answer.", iconName: "Lightbulb", sortOrder: 3, isActive: true },
    { pageSlug: "home", title: "Optimise Identity", description: "Identity, content and production built to carry that message everywhere it needs to go.", iconName: "Palette", sortOrder: 4, isActive: true },
    { pageSlug: "home", title: "Move to Action", description: "Campaigns, funnels and measurement that turn attention into revenue.", iconName: "TrendingUp", sortOrder: 5, isActive: true },
  ]);

  // ---- Site settings ---------------------------------------------------
  await db.insert(siteSettings).values([
    { settingKey: "site_name", settingValue: "Pixel Bloom", settingType: "text", category: "general", label: "Site name" },
    { settingKey: "tagline", settingValue: "Be Different.", settingType: "text", category: "general", label: "Tagline" },
    { settingKey: "contact_email", settingValue: "info@pixelbloomltd.com", settingType: "text", category: "contact", label: "Contact email" },
    { settingKey: "contact_phone", settingValue: "+233 (0) 50 695 6992", settingType: "text", category: "contact", label: "Contact phone" },
    { settingKey: "contact_address", settingValue: "K. Asante Avenue, Westland, Accra, Ghana", settingType: "text", category: "contact", label: "Office address" },
    { settingKey: "business_hours", settingValue: "Mon–Fri, 9am–6pm GMT", settingType: "text", category: "contact", label: "Business hours" },
  ]);

  // ---- Navigation ------------------------------------------------------
  await db.insert(navigationItems).values([
    { label: "Home", href: "/", sortOrder: 1, isActive: true },
    { label: "About", href: "/about", sortOrder: 2, isActive: true },
    { label: "Work", href: "/work", sortOrder: 3, isActive: true },
    { label: "Services", href: "/services", sortOrder: 4, isActive: true },
    { label: "Models", href: "/models", sortOrder: 5, isActive: true },
    { label: "Blog", href: "/blog", sortOrder: 6, isActive: true },
    { label: "Contact", href: "/contact", sortOrder: 7, isActive: true },
  ]);

  // ---- Social links ----------------------------------------------------
  await db.insert(socialLinks).values([
    { platform: "Instagram", url: "https://instagram.com/pixelbloomltd", iconName: "Instagram", sortOrder: 1, isActive: true },
    { platform: "LinkedIn", url: "https://linkedin.com/company/pixelbloomltd", iconName: "Linkedin", sortOrder: 2, isActive: true },
    { platform: "YouTube", url: "https://youtube.com/@pixelbloomltd", iconName: "Youtube", sortOrder: 3, isActive: true },
    { platform: "TikTok", url: "https://tiktok.com/@pixelbloomltd", iconName: "Music2", sortOrder: 4, isActive: true },
  ]);

  // ---- Footer ----------------------------------------------------------
  await db.insert(footerSections).values([
    { sectionKey: "about", title: "Pixel Bloom", content: "We create brands that don't compete — they get chosen. Photography, video and digital marketing from one studio in Accra.", sortOrder: 1, isActive: true },
    { sectionKey: "newsletter", title: "Stay in the Loop", content: "Creative production and marketing insights, once a month.", sortOrder: 2, isActive: true },
  ]);

  // ---- Pricing plans (four pillars) -----------------------------------
  await db.insert(pricingPlans).values([
    { name: "Brand & Strategy Studio", description: "Brand strategy, messaging, visual identity, naming, research and go-to-market direction.", priceGHS: 0, priceUSD: 10000, billingPeriod: "project", features: JSON.stringify(["Strategy & research", "Visual identity system", "Messaging framework", "Launch playbook"]), highlighted: false, ctaText: "Start a brand project", ctaLink: "/contact", sortOrder: 1, active: true },
    { name: "Content & Media Lab", description: "Monthly content production: video, photography, social, podcasts, livestreams and creator collaborations.", priceGHS: 0, priceUSD: 5000, billingPeriod: "month", features: JSON.stringify(["Monthly shoot days", "Social content engine", "Video & podcast production", "Creator partnerships"]), highlighted: true, ctaText: "Build a content engine", ctaLink: "/contact", sortOrder: 2, active: true },
    { name: "Growth & Performance", description: "SEO, paid media, email/CRM, CRO and analytics — managed against revenue targets.", priceGHS: 0, priceUSD: 4000, billingPeriod: "month", features: JSON.stringify(["Paid media management", "SEO & content", "Email & CRM automation", "Performance dashboard"]), highlighted: false, ctaText: "Grow with us", ctaLink: "/contact", sortOrder: 3, active: true },
    { name: "Innovation & Experiential", description: "Virtual and hybrid events, AR/VR, shoppable livestreams, digital twins and Web3 loyalty programmes.", priceGHS: 0, priceUSD: 20000, billingPeriod: "project", features: JSON.stringify(["Experiential concepting", "AR/VR & interactive builds", "Shoppable livestreams", "White-label partnerships"]), highlighted: false, ctaText: "Talk to us", ctaLink: "/contact", sortOrder: 4, active: true },
  ]);

  // ---- Production hub --------------------------------------------------
  await seedBookingPackages(db);

  // ---- Hero sections ---------------------------------------------------
  await db.insert(heroSections).values([
    { pageSlug: "home", heading: "Is Your Brand Growing?", subheading: "Strategic Planning", description: "Not sure where to start? Take our 2-minute assessment to find your perfect growth path.", ctaText: "Take the Quiz", ctaLink: "/quiz", backgroundType: "image", backgroundValue: "", isActive: true },
    { pageSlug: "work", heading: "Selected Works", subheading: "Portfolio", description: "Explore our work across photography, video production, digital marketing and brand strategy.", backgroundType: "image", isActive: true },
    { pageSlug: "services", heading: "Our Expertise", subheading: "Services", description: "We bridge the gap between creative production and strategic marketing, delivering comprehensive solutions for modern brands.", backgroundType: "image", isActive: true },
  ]);

  // ---- Page sections ---------------------------------------------------
  await db.insert(pageSections).values([
    { pageSlug: "home", sectionKey: "intro", sectionType: "text", title: "We don't just make things look good. We make them work.", subtitle: "", description: "Blending high-end production with data-driven marketing strategies.", content: "", isActive: true, sortOrder: 1 },
    { pageSlug: "work", sectionKey: "intro", sectionType: "text", title: "Featured Projects", subtitle: "Selected Works", description: "Explore our work across Photography, Video Production, Digital Marketing, and Brand Strategy", isActive: true, sortOrder: 1 },
  ]);

  console.log("[Seed] Pixel Bloom content seeded");
}
