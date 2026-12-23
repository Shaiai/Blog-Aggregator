/**
 * Drizzle ORM table definitions for the gator database.
 *
 * Schema changes should be followed by a generated migration under
 * src/lib/migrations.
 */
import { pgTable, timestamp, uuid, text } from "drizzle-orm/pg-core";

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