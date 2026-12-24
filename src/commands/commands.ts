/** Types and helpers for registering and dispatching CLI commands. */

import { User } from "src/lib/db/schema";
import { readConfig } from "../config";
import { getUser } from "../lib/db/queries/users";

/** A CLI command receives its name and all arguments following it. */
type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

/** Maps command names to their handlers. */
export type CommandsRegistry = Record<string, CommandHandler>;

/** Adds or replaces a command in a registry. */
export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
    registry[cmdName] = handler;
}

/** Looks up and runs a command, rejecting unknown command names. */
export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
    const handler = registry[cmdName];
    if (!handler) {
        throw new Error(`Unknown operations: ${cmdName}`);
    }
    await handler(cmdName, ...args);
}

type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

/** Wraps a command that requires a logged-in user. */
export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const config = readConfig();
    if (!config.currentUserName) {
      throw new Error("Log in before running this command");
    }

    const user = await getUser(config.currentUserName);
    if (!user) {
      throw new Error(`User ${config.currentUserName} was not found`);
    }

    await handler(cmdName, user, ...args);
  };
}