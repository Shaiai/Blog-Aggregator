-- Generates UUIDs for feed-follow rows when inserts omit the ID.
ALTER TABLE "feed_follows" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();