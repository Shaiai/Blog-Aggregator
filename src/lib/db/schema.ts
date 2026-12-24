/**
 * Drizzle ORM table definitions for the gator database.
 *
 * Schema changes should be followed by a generated migration under
 * src/lib/migrations.
 */
import { pgTable, timestamp, uuid, text, unique } from "drizzle-orm/pg-core";

/** Accounts are identified by a unique, generated UUID and username. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  name: text("name").notNull().unique(),
});

export type User = typeof users.$inferSelect;

/** RSS feeds and their owning users. */
export const feeds = pgTable("feeds", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  name: text("name").notNull(),
  url: text("url").notNull().unique(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
});

/** Row shape returned for an RSS feed. */
export type Feed = typeof feeds.$inferSelect;


/** Join table linking users to the feeds they follow. */
export const feedFollows = pgTable(
  "feed_follows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    feedId: uuid("feed_id")
      .notNull()
      .references(() => feeds.id, { onDelete: "cascade" }),
  },
  (table) => [
    unique().on(table.userId, table.feedId),
  ]
);

/** Row shape inferred for a feed-follow record. */
export type FeedFollows = typeof feedFollows.$inferSelect;