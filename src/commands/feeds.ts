import { readConfig } from "src/config";
import { db } from "src/lib/db";
import { createFeed, getAllFeeds } from "src/lib/db/queries/feeds";
import { getUser } from "src/lib/db/queries/users";
import { Feed, User } from "src/lib/db/schema";

/** Adds a feed for the currently logged-in user. */
export async function handlerAddFeed(cmdName: string, ...args: string[]){
    
    if (args.length != 2){
        throw new Error("This command takes 2 arguments name and url");
    }

    const config = readConfig();
    const userName = config.currentUserName;
    if (!userName) throw new Error("Log in before adding a feed");

    const currentUser = await getUser(userName);

    const feedName = args[0];
    const url = args[1];

    const feed = await createFeed(feedName, url, currentUser.id);
    if (!feed) {
        throw new Error("Failed to create feed");
    }

    console.log("Feed created successfully:")
    printfeed(feed, currentUser);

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