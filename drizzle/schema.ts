import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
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

/**
 * Configuration table for global settings (exchange rates, base fees, etc.)
 */
export const globalConfig = mysqlTable("global_config", {
  id: int("id").autoincrement().primaryKey(),
  cnyToUsdRate: decimal("cnyToUsdRate", { precision: 10, scale: 6 }).notNull().default("0.138"),
  baseShippingCostCny: decimal("baseShippingCostCny", { precision: 10, scale: 2 }).notNull().default("10"),
  baseCommissionPercentage: decimal("baseCommissionPercentage", { precision: 5, scale: 2 }).notNull().default("15"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GlobalConfig = typeof globalConfig.$inferSelect;
export type InsertGlobalConfig = typeof globalConfig.$inferInsert;

/**
 * User commission settings (allows per-user customization)
 */
export const userCommissionSettings = mysqlTable("user_commission_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  commissionPercentage: decimal("commissionPercentage", { precision: 5, scale: 2 }).notNull(),
  shippingCostCny: decimal("shippingCostCny", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCommissionSettings = typeof userCommissionSettings.$inferSelect;
export type InsertUserCommissionSettings = typeof userCommissionSettings.$inferInsert;

/**
 * Search history for tracking user searches
 */
export const searchHistory = mysqlTable("search_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  searchType: mysqlEnum("searchType", ["keyword", "image", "link"]).notNull(),
  searchQuery: text("searchQuery").notNull(),
  platform: mysqlEnum("platform", ["1688", "taobao", "both"]).notNull().default("both"),
  resultCount: int("resultCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("userIdIdx").on(table.userId),
}));

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = typeof searchHistory.$inferInsert;

/**
 * Favorite products for users
 */
export const favoriteProducts = mysqlTable("favorite_products", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: varchar("productId", { length: 255 }).notNull(),
  productTitle: text("productTitle"),
  productImage: text("productImage"),
  productLink: text("productLink"),
  platform: mysqlEnum("platform", ["1688", "taobao"]).notNull(),
  priceCny: decimal("priceCny", { precision: 12, scale: 2 }),
  priceUsd: decimal("priceUsd", { precision: 12, scale: 2 }),
  shippingCostCny: decimal("shippingCostCny", { precision: 10, scale: 2 }),
  commissionPercentage: decimal("commissionPercentage", { precision: 5, scale: 2 }),
  finalPrice: decimal("finalPrice", { precision: 12, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userIdIdx").on(table.userId),
  productIdIdx: index("productIdIdx").on(table.productId),
}));

export type FavoriteProduct = typeof favoriteProducts.$inferSelect;
export type InsertFavoriteProduct = typeof favoriteProducts.$inferInsert;

/**
 * Product cache for storing API results temporarily
 */
export const productCache = mysqlTable("product_cache", {
  id: int("id").autoincrement().primaryKey(),
  productId: varchar("productId", { length: 255 }).notNull().unique(),
  platform: mysqlEnum("platform", ["1688", "taobao"]).notNull(),
  productData: text("productData").notNull(), // JSON stringified product data
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  expiresAtIdx: index("expiresAtIdx").on(table.expiresAt),
}));

export type ProductCache = typeof productCache.$inferSelect;
export type InsertProductCache = typeof productCache.$inferInsert;