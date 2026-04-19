CREATE TABLE `listing_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyName` varchar(191) NOT NULL,
	`contactName` varchar(191) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(64) NOT NULL,
	`tradeCategory` varchar(64) NOT NULL,
	`city` varchar(128) NOT NULL,
	`serviceArea` text,
	`website` varchar(512),
	`message` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_requests_id` PRIMARY KEY(`id`)
);
