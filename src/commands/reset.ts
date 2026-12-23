import { db } from "src/lib/db";
import { users } from "src/lib/db/schema";

/** Deletes all registered users and confirms success. */
export async function reset(_cmdName: string, ...args: string[]) {
    if (args.length > 1) {
        throw new Error("This command only uses the command name!");
    }

    await db.delete(users);
    console.log("Table [users] successfully reset!");
}