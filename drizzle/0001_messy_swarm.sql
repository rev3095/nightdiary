CREATE TABLE `diaries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerHash` varchar(64) NOT NULL,
	`title` varchar(100) NOT NULL,
	`date` varchar(10) NOT NULL,
	`venue` varchar(120) NOT NULL,
	`rating` int NOT NULL,
	`content` text NOT NULL,
	`result` enum('escaped','failed') NOT NULL,
	`genre` enum('fantasy','mystery','horror','adventure','emotion') NOT NULL,
	`people` int NOT NULL,
	`minutes` int NOT NULL,
	`favorite` int NOT NULL DEFAULT 0,
	`color` enum('teal','walnut','indigo','burgundy') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `diaries_id` PRIMARY KEY(`id`)
);
