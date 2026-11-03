import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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

export const escapeThemes = mysqlTable("escapeThemes", {
  id: int("id").autoincrement().primaryKey(),
  identityHash: varchar("identityHash", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 100 }).notNull(),
  store: varchar("store", { length: 120 }).notNull(),
  region: varchar("region", { length: 20 }).notNull(),
  district: varchar("district", { length: 100 }).default("").notNull(),
  minutes: int("minutes"),
  price: int("price"),
  genre: mysqlEnum("genre", ["fantasy", "mystery", "horror", "adventure", "emotion"]),
  sourceUrl: varchar("sourceUrl", { length: 1000 }).notNull(),
  checkedAt: varchar("checkedAt", { length: 10 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const diaries = mysqlTable("diaries", {
  id: int("id").autoincrement().primaryKey(),
  themeId: int("themeId"),
  ownerHash: varchar("ownerHash", { length: 64 }).notNull(),
  title: varchar("title", { length: 100 }).notNull(),
  date: varchar("date", { length: 10 }).notNull(),
  venue: varchar("venue", { length: 120 }).notNull(),
  rating: int("rating").notNull(),
  content: text("content").notNull(),
  result: mysqlEnum("result", ["escaped", "failed"]).notNull(),
  genre: mysqlEnum("genre", ["fantasy", "mystery", "horror", "adventure", "emotion"]).notNull(),
  people: int("people").notNull(),
  minutes: int("minutes").notNull(),
  favorite: int("favorite").default(0).notNull(),
  color: mysqlEnum("color", ["teal", "walnut", "indigo", "burgundy"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
