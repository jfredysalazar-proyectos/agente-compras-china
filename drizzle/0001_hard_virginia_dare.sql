CREATE TABLE `favorite_products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` varchar(255) NOT NULL,
	`productTitle` text,
	`productImage` text,
	`productLink` text,
	`platform` enum('1688','taobao') NOT NULL,
	`priceCny` decimal(12,2),
	`priceUsd` decimal(12,2),
	`shippingCostCny` decimal(10,2),
	`commissionPercentage` decimal(5,2),
	`finalPrice` decimal(12,2),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `favorite_products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `global_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cnyToUsdRate` decimal(10,6) NOT NULL DEFAULT '0.138',
	`baseShippingCostCny` decimal(10,2) NOT NULL DEFAULT '10',
	`baseCommissionPercentage` decimal(5,2) NOT NULL DEFAULT '15',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `global_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `product_cache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` varchar(255) NOT NULL,
	`platform` enum('1688','taobao') NOT NULL,
	`productData` text NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `product_cache_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_cache_productId_unique` UNIQUE(`productId`)
);
--> statement-breakpoint
CREATE TABLE `search_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`searchType` enum('keyword','image','link') NOT NULL,
	`searchQuery` text NOT NULL,
	`platform` enum('1688','taobao','both') NOT NULL DEFAULT 'both',
	`resultCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_commission_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`commissionPercentage` decimal(5,2) NOT NULL,
	`shippingCostCny` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_commission_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `favorite_products` (`userId`);--> statement-breakpoint
CREATE INDEX `productIdIdx` ON `favorite_products` (`productId`);--> statement-breakpoint
CREATE INDEX `expiresAtIdx` ON `product_cache` (`expiresAt`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `search_history` (`userId`);