CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" varchar(128) NOT NULL,
	"password" varchar(512) NOT NULL,
	"email" varchar(320),
	"role" varchar(32) DEFAULT 'admin',
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "admin_users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "audio_tracks" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(256) NOT NULL,
	"artist" varchar(256) NOT NULL,
	"album" varchar(256),
	"duration" integer,
	"audio_url" text NOT NULL,
	"cover_image" text,
	"genre" varchar(64),
	"release_year" integer,
	"description" text,
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"play_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "availability_slots" (
	"id" serial PRIMARY KEY NOT NULL,
	"date" varchar(32) NOT NULL,
	"time_slot" varchar(16) NOT NULL,
	"service_type" varchar(64) NOT NULL,
	"available" boolean DEFAULT true,
	"max_bookings" integer DEFAULT 1,
	"current_bookings" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blog" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(512) NOT NULL,
	"slug" varchar(256) NOT NULL,
	"excerpt" text,
	"content" text NOT NULL,
	"image" text,
	"category" varchar(128),
	"tags" text,
	"author" varchar(256),
	"published" boolean DEFAULT false,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "blog_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"package_id" varchar(128) NOT NULL,
	"package_name" varchar(256) NOT NULL,
	"service_type" varchar(64) NOT NULL,
	"appointment_date" varchar(32) NOT NULL,
	"appointment_time" varchar(16) NOT NULL,
	"duration" varchar(64) NOT NULL,
	"price_ghs" double precision NOT NULL,
	"price_usd" double precision NOT NULL,
	"currency" varchar(8) NOT NULL,
	"amount_paid" double precision NOT NULL,
	"payment_status" varchar(32) DEFAULT 'pending',
	"payment_reference" varchar(256),
	"payment_method" varchar(64),
	"status" varchar(32) DEFAULT 'pending',
	"customer_name" varchar(256) NOT NULL,
	"customer_email" varchar(320) NOT NULL,
	"customer_phone" varchar(32),
	"notes" text,
	"admin_notes" text,
	"confirmed_at" timestamp,
	"cancelled_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "case_studies" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(512) NOT NULL,
	"slug" varchar(256) NOT NULL,
	"client" varchar(256) NOT NULL,
	"industry" varchar(128),
	"challenge" text,
	"solution" text,
	"results" text,
	"image" text,
	"images" text,
	"testimonial" text,
	"testimonial_author" varchar(256),
	"testimonial_role" varchar(256),
	"services" text,
	"featured" boolean DEFAULT false,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "case_studies_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "contact_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"email" varchar(320) NOT NULL,
	"company" varchar(256),
	"subject" varchar(512),
	"budget_range" varchar(64),
	"message" text NOT NULL,
	"phone" varchar(32),
	"status" varchar(32) DEFAULT 'new',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "content_blocks" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_slug" varchar(128) NOT NULL,
	"block_type" varchar(64) NOT NULL,
	"heading" varchar(512),
	"content" text,
	"media_url" text,
	"media_urls" text,
	"cta_text" varchar(128),
	"cta_link" varchar(256),
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "exchange_rates" (
	"id" serial PRIMARY KEY NOT NULL,
	"from_currency" varchar(8) NOT NULL,
	"to_currency" varchar(8) NOT NULL,
	"rate" double precision NOT NULL,
	"source" varchar(128) NOT NULL,
	"fetched_at" varchar(64) NOT NULL,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "faq_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar(128),
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" serial PRIMARY KEY NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar(128),
	"page_slug" varchar(128),
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "footer_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"section_key" varchar(128) NOT NULL,
	"title" varchar(256),
	"content" text,
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "footer_sections_section_key_unique" UNIQUE("section_key")
);
--> statement-breakpoint
CREATE TABLE "hero_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_slug" varchar(128) NOT NULL,
	"heading" varchar(512) NOT NULL,
	"subheading" varchar(512),
	"description" text,
	"cta_text" varchar(128),
	"cta_link" varchar(256),
	"background_type" varchar(32) DEFAULT 'none',
	"background_value" text,
	"media_url" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "hero_sections_page_slug_unique" UNIQUE("page_slug")
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar(128) NOT NULL,
	"url" varchar(256) NOT NULL,
	"parent_id" integer,
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "model_gallery" (
	"id" serial PRIMARY KEY NOT NULL,
	"model_id" integer NOT NULL,
	"image_url" text NOT NULL,
	"caption" varchar(256),
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "models" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"gender" varchar(32) NOT NULL,
	"height" varchar(32),
	"weight" varchar(32),
	"eye_color" varchar(64),
	"hair_color" varchar(64),
	"bust_chest" varchar(32),
	"waist" varchar(32),
	"shoe" varchar(32),
	"profile_image" text,
	"bio" text,
	"instagram" text,
	"active" boolean DEFAULT true,
	"featured" boolean DEFAULT false,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "navigation_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar(128) NOT NULL,
	"href" varchar(256) NOT NULL,
	"parent_id" integer,
	"icon_name" varchar(64),
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(320) NOT NULL,
	"status" varchar(32) DEFAULT 'active',
	"subscribed_at" timestamp DEFAULT now(),
	"unsubscribed_at" timestamp,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "page_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_slug" varchar(128) NOT NULL,
	"section_key" varchar(128) NOT NULL,
	"section_type" varchar(64) NOT NULL,
	"title" varchar(512),
	"subtitle" varchar(512),
	"description" text,
	"content" text,
	"background_type" varchar(32) DEFAULT 'none',
	"background_value" text,
	"is_active" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "portfolio" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(256) NOT NULL,
	"category" varchar(128) NOT NULL,
	"description" text,
	"image" text,
	"client" varchar(256),
	"year" varchar(8),
	"tags" text,
	"featured" boolean DEFAULT false,
	"show_on_homepage" boolean DEFAULT false,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "pricing_plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"description" text,
	"price_ghs" double precision NOT NULL,
	"price_usd" double precision NOT NULL,
	"billing_period" varchar(32),
	"features" text,
	"highlighted" boolean DEFAULT false,
	"cta_text" varchar(128),
	"cta_link" varchar(256),
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "process_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_slug" varchar(128) NOT NULL,
	"title" varchar(256) NOT NULL,
	"description" text,
	"icon_name" varchar(64),
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "production_services" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"price_ghs" double precision NOT NULL,
	"price_usd" double precision NOT NULL,
	"duration" varchar(64),
	"description" text,
	"associated_service" varchar(128),
	"features" text,
	"active" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(256) NOT NULL,
	"slug" varchar(256) NOT NULL,
	"description" text,
	"icon" varchar(64),
	"features" text,
	"image" text,
	"active" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"setting_key" varchar(128) NOT NULL,
	"setting_value" text,
	"setting_type" varchar(32) DEFAULT 'string',
	"description" text,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "settings_setting_key_unique" UNIQUE("setting_key")
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"setting_key" varchar(128) NOT NULL,
	"setting_value" text,
	"setting_type" varchar(32) DEFAULT 'text',
	"category" varchar(64) DEFAULT 'general',
	"label" varchar(256),
	"description" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "site_settings_setting_key_unique" UNIQUE("setting_key")
);
--> statement-breakpoint
CREATE TABLE "social_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"platform" varchar(64) NOT NULL,
	"url" text NOT NULL,
	"icon_name" varchar(64),
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar(256) NOT NULL,
	"value" varchar(64) NOT NULL,
	"suffix" varchar(16),
	"icon_name" varchar(64),
	"page_slug" varchar(128),
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "team" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"role" varchar(128) NOT NULL,
	"bio" text,
	"photo" text,
	"linkedin" text,
	"twitter" text,
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(256) NOT NULL,
	"role" varchar(128),
	"company" varchar(256),
	"content" text NOT NULL,
	"rating" integer DEFAULT 5,
	"photo" text,
	"project" varchar(256),
	"active" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" varchar(16) DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
