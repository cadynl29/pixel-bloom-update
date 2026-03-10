import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, float, serial } from "drizzle-orm/mysql-core";

/**
 * Core user table backing Manus OAuth auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================================================
// BOOKINGS
// ============================================================================
export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id"),
  packageId: varchar("package_id", { length: 128 }).notNull(),
  packageName: varchar("package_name", { length: 256 }).notNull(),
  serviceType: varchar("service_type", { length: 64 }).notNull(),
  appointmentDate: varchar("appointment_date", { length: 32 }).notNull(),
  appointmentTime: varchar("appointment_time", { length: 16 }).notNull(),
  duration: varchar("duration", { length: 64 }).notNull(),
  priceGHS: float("price_ghs").notNull(),
  priceUSD: float("price_usd").notNull(),
  currency: varchar("currency", { length: 8 }).notNull(),
  amountPaid: float("amount_paid").notNull(),
  paymentStatus: varchar("payment_status", { length: 32 }).default("pending"),
  paymentReference: varchar("payment_reference", { length: 256 }),
  paymentMethod: varchar("payment_method", { length: 64 }),
  status: varchar("status", { length: 32 }).default("pending"),
  customerName: varchar("customer_name", { length: 256 }).notNull(),
  customerEmail: varchar("customer_email", { length: 320 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 32 }),
  notes: text("notes"),
  adminNotes: text("admin_notes"),
  confirmedAt: timestamp("confirmed_at"),
  cancelledAt: timestamp("cancelled_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// EXCHANGE RATES
// ============================================================================
export const exchangeRates = mysqlTable("exchange_rates", {
  id: int("id").autoincrement().primaryKey(),
  fromCurrency: varchar("from_currency", { length: 8 }).notNull(),
  toCurrency: varchar("to_currency", { length: 8 }).notNull(),
  rate: float("rate").notNull(),
  source: varchar("source", { length: 128 }).notNull(),
  fetchedAt: varchar("fetched_at", { length: 64 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// AUDIO TRACKS
// ============================================================================
export const audioTracks = mysqlTable("audio_tracks", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  artist: varchar("artist", { length: 256 }).notNull(),
  album: varchar("album", { length: 256 }),
  duration: int("duration"),
  audioUrl: text("audio_url").notNull(),
  coverImage: text("cover_image"),
  genre: varchar("genre", { length: 64 }),
  releaseYear: int("release_year"),
  description: text("description"),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  playCount: int("play_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// AVAILABILITY SLOTS
// ============================================================================
export const availabilitySlots = mysqlTable("availability_slots", {
  id: int("id").autoincrement().primaryKey(),
  date: varchar("date", { length: 32 }).notNull(),
  timeSlot: varchar("time_slot", { length: 16 }).notNull(),
  serviceType: varchar("service_type", { length: 64 }).notNull(),
  available: boolean("available").default(true),
  maxBookings: int("max_bookings").default(1),
  currentBookings: int("current_bookings").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// PORTFOLIO
// ============================================================================
export const portfolio = mysqlTable("portfolio", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  category: varchar("category", { length: 128 }).notNull(),
  description: text("description"),
  image: text("image"),
  client: varchar("client", { length: 256 }),
  year: varchar("year", { length: 8 }),
  tags: text("tags"),
  featured: boolean("featured").default(false),
  showOnHomepage: boolean("show_on_homepage").default(false),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// TEAM
// ============================================================================
export const team = mysqlTable("team", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  role: varchar("role", { length: 128 }).notNull(),
  bio: text("bio"),
  photo: text("photo"),
  linkedin: text("linkedin"),
  twitter: text("twitter"),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// BLOG
// ============================================================================
export const blog = mysqlTable("blog", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  slug: varchar("slug", { length: 256 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  image: text("image"),
  category: varchar("category", { length: 128 }),
  tags: text("tags"),
  author: varchar("author", { length: 256 }),
  published: boolean("published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// CASE STUDIES
// ============================================================================
export const caseStudies = mysqlTable("case_studies", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  slug: varchar("slug", { length: 256 }).notNull().unique(),
  client: varchar("client", { length: 256 }).notNull(),
  industry: varchar("industry", { length: 128 }),
  challenge: text("challenge"),
  solution: text("solution"),
  results: text("results"),
  image: text("image"),
  images: text("images"),
  testimonial: text("testimonial"),
  testimonialAuthor: varchar("testimonial_author", { length: 256 }),
  testimonialRole: varchar("testimonial_role", { length: 256 }),
  services: text("services"),
  featured: boolean("featured").default(false),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// SERVICES
// ============================================================================
export const services = mysqlTable("services", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  slug: varchar("slug", { length: 256 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 64 }),
  features: text("features"),
  image: text("image"),
  active: boolean("active").default(true),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// TESTIMONIALS
// ============================================================================
export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  role: varchar("role", { length: 128 }),
  company: varchar("company", { length: 256 }),
  content: text("content").notNull(),
  rating: int("rating").default(5),
  photo: text("photo"),
  project: varchar("project", { length: 256 }),
  active: boolean("active").default(true),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// SETTINGS
// ============================================================================
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("setting_key", { length: 128 }).notNull().unique(),
  value: text("setting_value"),
  type: varchar("setting_type", { length: 32 }).default("string"),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// ADMIN USERS (separate from Manus OAuth users)
// ============================================================================
export const adminUsers = mysqlTable("admin_users", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 128 }).notNull().unique(),
  password: varchar("password", { length: 512 }).notNull(),
  email: varchar("email", { length: 320 }),
  role: varchar("role", { length: 32 }).default("admin"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// CONTACT SUBMISSIONS
// ============================================================================
export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  company: varchar("company", { length: 256 }),
  subject: varchar("subject", { length: 512 }),
  budgetRange: varchar("budget_range", { length: 64 }),
  message: text("message").notNull(),
  phone: varchar("phone", { length: 32 }),
  status: varchar("status", { length: 32 }).default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// NEWSLETTER SUBSCRIBERS
// ============================================================================
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  status: varchar("status", { length: 32 }).default("active"),
  subscribedAt: timestamp("subscribed_at").defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at"),
});

// ============================================================================
// PRODUCTION SERVICES
// ============================================================================
export const productionServices = mysqlTable("production_services", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  priceGHS: float("price_ghs").notNull(),
  priceUSD: float("price_usd").notNull(),
  duration: varchar("duration", { length: 64 }),
  description: text("description"),
  associatedService: varchar("associated_service", { length: 128 }),
  features: text("features"),
  active: boolean("active").default(true),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// CMS TABLES
// ============================================================================

// Hero Sections
export const heroSections = mysqlTable("hero_sections", {
  id: int("id").autoincrement().primaryKey(),
  pageSlug: varchar("page_slug", { length: 128 }).notNull().unique(),
  heading: varchar("heading", { length: 512 }).notNull(),
  subheading: varchar("subheading", { length: 512 }),
  description: text("description"),
  ctaText: varchar("cta_text", { length: 128 }),
  ctaLink: varchar("cta_link", { length: 256 }),
  backgroundType: varchar("background_type", { length: 32 }).default("none"),
  backgroundValue: text("background_value"),
  mediaUrl: text("media_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Content Blocks
export const contentBlocks = mysqlTable("content_blocks", {
  id: int("id").autoincrement().primaryKey(),
  pageSlug: varchar("page_slug", { length: 128 }).notNull(),
  blockType: varchar("block_type", { length: 64 }).notNull(),
  heading: varchar("heading", { length: 512 }),
  content: text("content"),
  mediaUrl: text("media_url"),
  mediaUrls: text("media_urls"),
  ctaText: varchar("cta_text", { length: 128 }),
  ctaLink: varchar("cta_link", { length: 256 }),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// FAQ Items
export const faqItems = mysqlTable("faq_items", {
  id: int("id").autoincrement().primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: varchar("category", { length: 128 }),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pricing Plans
export const pricingPlans = mysqlTable("pricing_plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  description: text("description"),
  priceGHS: float("price_ghs").notNull(),
  priceUSD: float("price_usd").notNull(),
  billingPeriod: varchar("billing_period", { length: 32 }),
  features: text("features"),
  highlighted: boolean("highlighted").default(false),
  ctaText: varchar("cta_text", { length: 128 }),
  ctaLink: varchar("cta_link", { length: 256 }),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Social Links
export const socialLinks = mysqlTable("social_links", {
  id: int("id").autoincrement().primaryKey(),
  platform: varchar("platform", { length: 64 }).notNull(),
  url: text("url").notNull(),
  iconName: varchar("icon_name", { length: 64 }),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Menu Items
export const menuItems = mysqlTable("menu_items", {
  id: int("id").autoincrement().primaryKey(),
  label: varchar("label", { length: 128 }).notNull(),
  url: varchar("url", { length: 256 }).notNull(),
  parentId: int("parent_id"),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Page Sections
export const pageSections = mysqlTable("page_sections", {
  id: int("id").autoincrement().primaryKey(),
  pageSlug: varchar("page_slug", { length: 128 }).notNull(),
  sectionKey: varchar("section_key", { length: 128 }).notNull(),
  sectionType: varchar("section_type", { length: 64 }).notNull(),
  title: varchar("title", { length: 512 }),
  subtitle: varchar("subtitle", { length: 512 }),
  description: text("description"),
  content: text("content"),
  backgroundType: varchar("background_type", { length: 32 }).default("none"),
  backgroundValue: text("background_value"),
  isActive: boolean("is_active").default(true),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Site Settings
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").autoincrement().primaryKey(),
  settingKey: varchar("setting_key", { length: 128 }).notNull().unique(),
  settingValue: text("setting_value"),
  settingType: varchar("setting_type", { length: 32 }).default("text"),
  category: varchar("category", { length: 64 }).default("general"),
  label: varchar("label", { length: 256 }),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// FAQs (CMS)
export const faqs = mysqlTable("faqs", {
  id: int("id").autoincrement().primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: varchar("category", { length: 128 }),
  pageSlug: varchar("page_slug", { length: 128 }),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Stats
export const stats = mysqlTable("stats", {
  id: int("id").autoincrement().primaryKey(),
  label: varchar("label", { length: 256 }).notNull(),
  value: varchar("value", { length: 64 }).notNull(),
  suffix: varchar("suffix", { length: 16 }),
  iconName: varchar("icon_name", { length: 64 }),
  pageSlug: varchar("page_slug", { length: 128 }),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Process Steps
export const processSteps = mysqlTable("process_steps", {
  id: int("id").autoincrement().primaryKey(),
  pageSlug: varchar("page_slug", { length: 128 }).notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  iconName: varchar("icon_name", { length: 64 }),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Navigation Items
export const navigationItems = mysqlTable("navigation_items", {
  id: int("id").autoincrement().primaryKey(),
  label: varchar("label", { length: 128 }).notNull(),
  href: varchar("href", { length: 256 }).notNull(),
  parentId: int("parent_id"),
  iconName: varchar("icon_name", { length: 64 }),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Footer Sections
export const footerSections = mysqlTable("footer_sections", {
  id: int("id").autoincrement().primaryKey(),
  sectionKey: varchar("section_key", { length: 128 }).notNull().unique(),
  title: varchar("title", { length: 256 }),
  content: text("content"),
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// MODELS
// ============================================================================
export const models = mysqlTable("models", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  gender: mysqlEnum("gender", ["female", "male"]).notNull(),
  height: varchar("height", { length: 32 }),
  weight: varchar("weight", { length: 32 }),
  eyeColor: varchar("eye_color", { length: 64 }),
  hairColor: varchar("hair_color", { length: 64 }),
  bustChest: varchar("bust_chest", { length: 32 }),
  waist: varchar("waist", { length: 32 }),
  shoe: varchar("shoe", { length: 32 }),
  profileImage: text("profile_image"),
  bio: text("bio"),
  instagram: text("instagram"),
  active: boolean("active").default(true),
  featured: boolean("featured").default(false),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const modelGallery = mysqlTable("model_gallery", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("model_id").notNull(),
  imageUrl: text("image_url").notNull(),
  caption: varchar("caption", { length: 256 }),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});
