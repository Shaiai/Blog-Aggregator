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

/** Reads, validates, and returns the persisted application configuration. */
export function readConfig () {
    const homePath = getConfigFilePath();
    const currConfig = fs.readFileSync(homePath, "utf8");
    const results = JSON.parse(currConfig);
    return validateConfig(results);
}

/** Resolves the path to the gator configuration file. */
export function getConfigFilePath() : string {
    const homePath = os.homedir();
    const filePath = path.join(homePath, '.gatorconfig.json');
    return filePath;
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

