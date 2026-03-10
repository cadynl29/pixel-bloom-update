CREATE TABLE `admin_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(128) NOT NULL,
	`password` varchar(512) NOT NULL,
	`email` varchar(320),
	`role` varchar(32) DEFAULT 'admin',
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `audio_tracks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(256) NOT NULL,
	`artist` varchar(256) NOT NULL,
	`album` varchar(256),
	`duration` int,
	`audio_url` text NOT NULL,
	`cover_image` text,
	`genre` varchar(64),
	`release_year` int,
	`description` text,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`play_count` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `audio_tracks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `availability_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` varchar(32) NOT NULL,
	`time_slot` varchar(16) NOT NULL,
	`service_type` varchar(64) NOT NULL,
	`available` boolean DEFAULT true,
	`max_bookings` int DEFAULT 1,
	`current_bookings` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `availability_slots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `blog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(512) NOT NULL,
	`slug` varchar(256) NOT NULL,
	`excerpt` text,
	`content` text NOT NULL,
	`image` text,
	`category` varchar(128),
	`tags` text,
	`author` varchar(256),
	`published` boolean DEFAULT false,
	`published_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `blog_id` PRIMARY KEY(`id`),
	CONSTRAINT `blog_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`package_id` varchar(128) NOT NULL,
	`package_name` varchar(256) NOT NULL,
	`service_type` varchar(64) NOT NULL,
	`appointment_date` varchar(32) NOT NULL,
	`appointment_time` varchar(16) NOT NULL,
	`duration` varchar(64) NOT NULL,
	`price_ghs` float NOT NULL,
	`price_usd` float NOT NULL,
	`currency` varchar(8) NOT NULL,
	`amount_paid` float NOT NULL,
	`payment_status` varchar(32) DEFAULT 'pending',
	`payment_reference` varchar(256),
	`payment_method` varchar(64),
	`status` varchar(32) DEFAULT 'pending',
	`customer_name` varchar(256) NOT NULL,
	`customer_email` varchar(320) NOT NULL,
	`customer_phone` varchar(32),
	`notes` text,
	`admin_notes` text,
	`confirmed_at` timestamp,
	`cancelled_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `case_studies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(512) NOT NULL,
	`slug` varchar(256) NOT NULL,
	`client` varchar(256) NOT NULL,
	`industry` varchar(128),
	`challenge` text,
	`solution` text,
	`results` text,
	`image` text,
	`images` text,
	`testimonial` text,
	`testimonial_author` varchar(256),
	`testimonial_role` varchar(256),
	`services` text,
	`featured` boolean DEFAULT false,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `case_studies_id` PRIMARY KEY(`id`),
	CONSTRAINT `case_studies_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `contact_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`email` varchar(320) NOT NULL,
	`company` varchar(256),
	`subject` varchar(512),
	`budget_range` varchar(64),
	`message` text NOT NULL,
	`phone` varchar(32),
	`status` varchar(32) DEFAULT 'new',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `contact_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content_blocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`page_slug` varchar(128) NOT NULL,
	`block_type` varchar(64) NOT NULL,
	`heading` varchar(512),
	`content` text,
	`media_url` text,
	`media_urls` text,
	`cta_text` varchar(128),
	`cta_link` varchar(256),
	`sort_order` int DEFAULT 0,
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `content_blocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exchange_rates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`from_currency` varchar(8) NOT NULL,
	`to_currency` varchar(8) NOT NULL,
	`rate` float NOT NULL,
	`source` varchar(128) NOT NULL,
	`fetched_at` varchar(64) NOT NULL,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `exchange_rates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `faq_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`question` text NOT NULL,
	`answer` text NOT NULL,
	`category` varchar(128),
	`sort_order` int DEFAULT 0,
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `faq_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `faqs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`question` text NOT NULL,
	`answer` text NOT NULL,
	`category` varchar(128),
	`page_slug` varchar(128),
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `faqs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `footer_sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`section_key` varchar(128) NOT NULL,
	`title` varchar(256),
	`content` text,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `footer_sections_id` PRIMARY KEY(`id`),
	CONSTRAINT `footer_sections_section_key_unique` UNIQUE(`section_key`)
);
--> statement-breakpoint
CREATE TABLE `hero_sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`page_slug` varchar(128) NOT NULL,
	`heading` varchar(512) NOT NULL,
	`subheading` varchar(512),
	`description` text,
	`cta_text` varchar(128),
	`cta_link` varchar(256),
	`background_type` varchar(32) DEFAULT 'none',
	`background_value` text,
	`media_url` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `hero_sections_id` PRIMARY KEY(`id`),
	CONSTRAINT `hero_sections_page_slug_unique` UNIQUE(`page_slug`)
);
--> statement-breakpoint
CREATE TABLE `menu_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`label` varchar(128) NOT NULL,
	`url` varchar(256) NOT NULL,
	`parent_id` int,
	`sort_order` int DEFAULT 0,
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `menu_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `navigation_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`label` varchar(128) NOT NULL,
	`href` varchar(256) NOT NULL,
	`parent_id` int,
	`icon_name` varchar(64),
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `navigation_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `newsletter_subscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`status` varchar(32) DEFAULT 'active',
	`subscribed_at` timestamp DEFAULT (now()),
	`unsubscribed_at` timestamp,
	CONSTRAINT `newsletter_subscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletter_subscribers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `page_sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`page_slug` varchar(128) NOT NULL,
	`section_key` varchar(128) NOT NULL,
	`section_type` varchar(64) NOT NULL,
	`title` varchar(512),
	`subtitle` varchar(512),
	`description` text,
	`content` text,
	`background_type` varchar(32) DEFAULT 'none',
	`background_value` text,
	`is_active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `page_sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portfolio` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(256) NOT NULL,
	`category` varchar(128) NOT NULL,
	`description` text,
	`image` text,
	`client` varchar(256),
	`year` varchar(8),
	`tags` text,
	`featured` boolean DEFAULT false,
	`show_on_homepage` boolean DEFAULT false,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `portfolio_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pricing_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`description` text,
	`price_ghs` float NOT NULL,
	`price_usd` float NOT NULL,
	`billing_period` varchar(32),
	`features` text,
	`highlighted` boolean DEFAULT false,
	`cta_text` varchar(128),
	`cta_link` varchar(256),
	`sort_order` int DEFAULT 0,
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `pricing_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `process_steps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`page_slug` varchar(128) NOT NULL,
	`title` varchar(256) NOT NULL,
	`description` text,
	`icon_name` varchar(64),
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `process_steps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `production_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`price_ghs` float NOT NULL,
	`price_usd` float NOT NULL,
	`duration` varchar(64),
	`description` text,
	`associated_service` varchar(128),
	`features` text,
	`active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `production_services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(256) NOT NULL,
	`slug` varchar(256) NOT NULL,
	`description` text,
	`icon` varchar(64),
	`features` text,
	`image` text,
	`active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `services_id` PRIMARY KEY(`id`),
	CONSTRAINT `services_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`setting_key` varchar(128) NOT NULL,
	`setting_value` text,
	`setting_type` varchar(32) DEFAULT 'string',
	`description` text,
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_setting_key_unique` UNIQUE(`setting_key`)
);
--> statement-breakpoint
CREATE TABLE `site_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`setting_key` varchar(128) NOT NULL,
	`setting_value` text,
	`setting_type` varchar(32) DEFAULT 'text',
	`category` varchar(64) DEFAULT 'general',
	`label` varchar(256),
	`description` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `site_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_settings_setting_key_unique` UNIQUE(`setting_key`)
);
--> statement-breakpoint
CREATE TABLE `social_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform` varchar(64) NOT NULL,
	`url` text NOT NULL,
	`icon_name` varchar(64),
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `social_links_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`label` varchar(256) NOT NULL,
	`value` varchar(64) NOT NULL,
	`suffix` varchar(16),
	`icon_name` varchar(64),
	`page_slug` varchar(128),
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `team` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`role` varchar(128) NOT NULL,
	`bio` text,
	`photo` text,
	`linkedin` text,
	`twitter` text,
	`sort_order` int DEFAULT 0,
	`active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `team_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `testimonials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`role` varchar(128),
	`company` varchar(256),
	`content` text NOT NULL,
	`rating` int DEFAULT 5,
	`photo` text,
	`project` varchar(256),
	`active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `testimonials_id` PRIMARY KEY(`id`)
);
