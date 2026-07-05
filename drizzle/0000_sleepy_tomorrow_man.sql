CREATE TABLE `alerts` (
	`id` text PRIMARY KEY NOT NULL,
	`elderly_id` text NOT NULL,
	`alert_type` text NOT NULL,
	`alert_date` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`resolved_by` text,
	`resolved_at` integer,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`elderly_id`) REFERENCES `elderly_profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`resolved_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `daily_checkins` (
	`id` text PRIMARY KEY NOT NULL,
	`elderly_id` text NOT NULL,
	`checkin_date` text NOT NULL,
	`checkin_time` integer DEFAULT (unixepoch()),
	`source` text NOT NULL,
	FOREIGN KEY (`elderly_id`) REFERENCES `elderly_profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `elderly_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`self_care_level` text NOT NULL,
	`monthly_income` real NOT NULL,
	`address` text,
	`emergency_contact` text,
	`emergency_phone` text,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `family_bindings` (
	`id` text PRIMARY KEY NOT NULL,
	`family_user_id` text NOT NULL,
	`elderly_id` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`family_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`elderly_id`) REFERENCES `elderly_profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `health_records` (
	`id` text PRIMARY KEY NOT NULL,
	`elderly_id` text NOT NULL,
	`blood_pressure` text,
	`heart_rate` integer,
	`blood_sugar` real,
	`temperature` real,
	`weight` real,
	`notes` text,
	`recorded_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`elderly_id`) REFERENCES `elderly_profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `service_demands` (
	`id` text PRIMARY KEY NOT NULL,
	`elderly_id` text NOT NULL,
	`service_type` text NOT NULL,
	`monthly_frequency` integer NOT NULL,
	`month` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`elderly_id`) REFERENCES `elderly_profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_phone_unique` ON `users` (`phone`);