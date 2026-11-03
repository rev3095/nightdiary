CREATE TABLE `escapeThemes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`identityHash` varchar(64) NOT NULL,
	`title` varchar(100) NOT NULL,
	`store` varchar(120) NOT NULL,
	`region` varchar(20) NOT NULL,
	`district` varchar(100) NOT NULL DEFAULT '',
	`minutes` int,
	`price` int,
	`genre` enum('fantasy','mystery','horror','adventure','emotion'),
	`sourceUrl` varchar(1000) NOT NULL,
	`checkedAt` varchar(10) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `escapeThemes_id` PRIMARY KEY(`id`),
	CONSTRAINT `escapeThemes_identityHash_unique` UNIQUE(`identityHash`)
);
--> statement-breakpoint
ALTER TABLE `diaries` ADD `themeId` int;