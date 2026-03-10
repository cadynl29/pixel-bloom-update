CREATE TABLE `model_gallery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`model_id` int NOT NULL,
	`image_url` text NOT NULL,
	`caption` varchar(256),
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `model_gallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `models` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`gender` enum('female','male') NOT NULL,
	`height` varchar(32),
	`weight` varchar(32),
	`eye_color` varchar(64),
	`hair_color` varchar(64),
	`bust_chest` varchar(32),
	`waist` varchar(32),
	`shoe` varchar(32),
	`profile_image` text,
	`bio` text,
	`instagram` text,
	`active` boolean DEFAULT true,
	`featured` boolean DEFAULT false,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `models_id` PRIMARY KEY(`id`)
);
