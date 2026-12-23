/** User login and persistent current-user configuration helpers. */

import { Config, readConfig, getConfigFilePath } from "src/config";
import { getUser } from "src/lib/db/queries/users";
import fs from "fs";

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

/** Serializes configuration using the JSON keys persisted on disk. */
function writeConfig(cfg: Config): void {
    const configFilePath = getConfigFilePath();
    const cfgStringy = JSON.stringify({
        db_url: cfg.dbUrl,
        current_user_name: cfg.currentUserName,
    });
    fs.writeFileSync(configFilePath, cfgStringy);
}

/** Updates and persists the name of the currently logged-in user. */
export function setUser (user: string) {
    const currConfig = readConfig();
    currConfig.currentUserName = user;
    writeConfig(currConfig);
}


