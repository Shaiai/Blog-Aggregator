import { error } from "node:console";
import { readConfig } from "src/config";
import { db } from "src/lib/db";
import { createFeed, createFeedFollow, deleteAFeed, getAllFeeds, getFeed, getFeedFollowsForUser } from "src/lib/db/queries/feeds";
import { getUser } from "src/lib/db/queries/users";
import { Feed, User } from "src/lib/db/schema";

/** Adds a feed for the current user and creates their initial follow. */
export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]){
    
    if (args.length != 2){
        throw new Error("This command takes 2 arguments name and url");
    }

    const feedName = args[0];
    const url = args[1];

    const feed = await createFeed(feedName, url, user.id);
    const feedId = await getFeed(url);
    await createFeedFollow(user.id, feedId[0].id);
    if (!feed) {
        throw new Error("Failed to create feed");
    }

    console.log("Feed created successfully:")
    printfeed(feed, user);

}

/** Prints a feed and its owning user. */
export async function printfeed(feed: Feed, user: User){
    console.log(feed);
    console.log(user);
}

export async function handlerGetFeeds() {
    const feeds = await getAllFeeds();
    for (let feed of feeds){
        console.log(feed);
    }
}

/** Follows the feed whose URL is supplied in the command arguments. */
export async function handlerFeedFollow(cmdName: string, user: User, ...args: string[]){

    const feedId = await getFeed(args[0]);
    if(feedId[0].id === undefined){
        throw new Error(`The feed you suggested doesn't exist!`);
    }

   await createFeedFollow(user.id, feedId[0].id);
}

/** Lists the feeds followed by the current user. */
export async function handlerGetFollowing(cmdName: string, user: User, ...args: string[]){

    const feeds = await getFeedFollowsForUser(user.id);
    console.log(feeds);
}

/** Removes a feed follow for the specified user. */
export async function handlerDeleteFeed(cmdName: string, user: User, ...args: string[]){
    const deletedFeed = await deleteAFeed(user, args[0]);
    console.log(deletedFeed);
}