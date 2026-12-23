/** Types and helpers for registering and dispatching CLI commands. */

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