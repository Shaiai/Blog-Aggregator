import { url } from "node:inspector";
import { db } from "..";
import { feeds, users } from "../schema";
import { firstOrUndefined } from "./utils";
import { eq } from "drizzle-orm";

/** Inserts a feed for a user and returns the created row when available. */
export async function createFeed(feedName: string, url: string, userId: string){
    const result = await db.insert(feeds).values({
        name: feedName,
        url: url,
        userId: userId,
    }).returning();

    return firstOrUndefined(result);
}

export async function getAllFeeds() {
    const result = await db.select({
        name: feeds.name,
        url: feeds.url,
        username: users.name,
    }).from(feeds).innerJoin(users, eq(users.id, feeds.userId));

    return result;
}