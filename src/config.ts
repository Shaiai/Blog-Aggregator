/**
 * Persistent CLI configuration and command registry helpers.
 *
 * Configuration is stored at ~/.gatorconfig.json. This module also defines
 * the login command and shared command-dispatch behavior.
 */
import fs from "fs";
import os from "os";
import path from "path";
import { getUser } from "./lib/db/queries/users";

/** The application settings persisted outside the project directory. */
export type Config = {
    dbUrl: string,
    currentUserName?: string,
}

/** Updates and persists the name of the currently logged-in user. */
export function setUser (user: string) {
    const currConfig = readConfig();
    currConfig.currentUserName = user;
    writeConfig(currConfig);
}

/** Reads, validates, and returns the persisted application configuration. */
export function readConfig () {
    const homePath = getConfigFilePath();
    const currConfig = fs.readFileSync(homePath, "utf8");
    const results = JSON.parse(currConfig);
    return validateConfig(results);
}

/** Resolves the path to the gator configuration file. */
function getConfigFilePath() : string {
    const homePath = os.homedir();
    const filePath = path.join(homePath, '.gatorconfig.json');
    return filePath;
}

/** Serializes configuration using the JSON keys persisted on disk. */
function writeConfig(cfg: Config): void {
    const configFilePath = getConfigFilePath();
    const cfgStringy = JSON.stringify({
        db_url: cfg.dbUrl,
        current_user_name: cfg.currentUserName,
    });
    fs.writeFileSync(configFilePath, cfgStringy);
}

/** Converts raw JSON values to the application's Config shape. */
function validateConfig (rawConfig: any): Config {
    if (!rawConfig.db_url || typeof rawConfig.db_url !== "string"){
        throw new Error("The url must not be blank and must be a string~");
    }
    return {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user_name,
    }
}

/** A CLI command receives its name and all arguments following it. */
type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

/** Logs in an existing user or reports why login cannot proceed. */
export async function handlerLogin(cmdName: string, ...args: string[]){
    if (args.length <= 0){
        throw new Error("There were no arguments!");
    }
    const username = args[0];
    const result = await getUser(username);
    if(result === undefined){
        throw new Error("You can't log in to an account that doesn't exist!");
    }
    setUser(username);
    console.log(`User ${username} has been set!`);

}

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