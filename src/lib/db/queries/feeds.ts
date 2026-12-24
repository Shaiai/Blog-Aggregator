import { url } from "node:inspector";
import { db } from "..";
import { FeedFollows, feedFollows, feeds, User, users } from "../schema";
import { firstOrUndefined } from "./utils";
import { and, eq } from "drizzle-orm";

/** Inserts a feed for a user and returns the created row when available. */
export async function createFeed(feedName: string, url: string, userId: string){
    const result = await db.insert(feeds).values({
        name: feedName,
        url: url,
        userId: userId,
    }).returning();

    return firstOrUndefined(result);
}

/** Creates a follow relationship and returns it with the feed and user names. */
export async function createFeedFollow(userId: string, feedId: string){

    try{
        const [newFeedFollow] =
        await db
        .insert(feedFollows)
        .values({
            userId: userId,
            feedId: feedId,
        })
        .returning();

        const [results] = await db
        .select({
            id: feedFollows.id,
            createdAt: feedFollows.createdAt,
            updatedAt: feedFollows.updatedAt,
            feedName: feeds.name,
            userName: users.name,
            userId: users.id,
            feedId: feeds.id,
        }).from(feedFollows)
        .innerJoin(feeds, eq(feeds.id, feedFollows.feedId))
        .innerJoin(users, eq(users.id, feedFollows.userId))
        .where(eq(feedFollows.id, newFeedFollow.id));

        return results;
    }catch (err) {
        console.error((err as any).cause ?? err);
        throw err;
    }
}

/** Return all feeds */
export async function getAllFeeds() {
    const result = await db.select({
        name: feeds.name,
        url: feeds.url,
        username: users.name,
    }).from(feeds).innerJoin(users, eq(users.id, feeds.userId));

    return result;
}

/** Finds feed IDs matching the feed URL. */
export async function getFeed(url: string) {
    const result = await db
    .select({
        id: feeds.id,
    }).from(feeds).where(eq(feeds.url, url));
    return result;
}

/** Lists feed names followed by the user identified by ID. */
export async function getFeedFollowsForUser(user: string){
    try{
    const results = await db
    .select({
        userName: users.name,
        feedName: feeds.name,
    }).from(feedFollows)
    .innerJoin(feeds, eq(feeds.id, feedFollows.feedId))
    .innerJoin(users, eq(users.id, feedFollows.userId))
    .where(eq(users.id, user));

    return results;
    }catch (err) {
        console.error((err as any).cause ?? err);
        throw err;
    }
}

/** Deletes a user's follow relationship for the feed at the supplied URL. */
export async function deleteAFeed(user: User, url: string) {
    try{
        const feed = await getFeed(url);
        const results = await db
        .delete(feedFollows)
        .where(
            and(
                eq(feedFollows.userId, user.id),
                eq(feedFollows.feedId, feed[0].id)
            )
        );

        return results;
    }catch (err){
        throw new Error("There was a problem deleting this feed!");
    }
}