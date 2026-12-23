/**
 * User persistence and registration commands.
 *
 * These functions provide direct database operations and the register CLI
 * handler used by the application entry point.
 */
import { eq } from "drizzle-orm";
import { db } from "..";
import { users } from "../schema";
import { setUser, readConfig } from "src/config";

/** Inserts a new user and returns the created row. */
export async function createUser(name: string) {
  const [result] = await db.insert(users).values({ name: name }).returning();
  return result;
}

/** Finds a user by name, or returns undefined when no row exists. */
export async function getUser(name: string) {
    const [result] = await db.select().from(users).where(eq(users.name, name));
    return result || undefined;
}

/** Registers a username, sets it as the current user, and confirms success. */
export async function register(cmdName: string, ...args: string[]) {
    if (args.length != 1){
        throw new Error("You need to submit exactly one user!")
    }
    const username = args[0];
    await createUser(username);
    setUser(username);
    console.log("User created successfully!");
}

/** Deletes all registered users and confirms success. */
export async function reset(_cmdName: string, ...args: string[]) {
    if (args.length > 1) {
        throw new Error("This command only uses the command name!");
    }

    await db.delete(users);
    console.log("Table [users] successfully reset!");
}

/** Lists registered users and marks the current user. */
export async function getUsers(_cmdName: string, ...args: string[]) {
    if (args.length > 1) {
        throw new Error("This command only uses the command name!");
    }

    const config = readConfig();
    const registeredUsers = await db.select().from(users);

    for (const user of registeredUsers) {
        if (user.name === config.currentUserName) {
            console.log(`* ${user.name} (current)`);
        } else {
            console.log(`* ${user.name}`);
        }
    }
}