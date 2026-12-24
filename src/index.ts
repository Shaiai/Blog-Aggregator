/**
 * Application entry point and command wiring.
 *
 * Parses process arguments, dispatches a registered command, and exits with
 * the appropriate status for success or failure.
 */
import { 
  getUsers,
  register,       
 } from "./lib/db/queries/users";
import { CommandsRegistry, registerCommand, runCommand, middlewareLoggedIn } from "./commands/commands";
import { handlerLogin } from "./commands/users";
import { reset } from "./commands/reset";
import { handlerAgg } from "./commands/aggregate";
import { handlerAddFeed, handlerDeleteFeed, handlerFeedFollow, handlerGetFeeds, handlerGetFollowing } from "./commands/feeds";

/** Runs the CLI using the command arguments supplied to the process. */
async function main() {
  const registry: CommandsRegistry = {};

  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", register); 
  registerCommand(registry, "reset", reset);
  registerCommand(registry, "users", getUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, 'feeds', handlerGetFeeds);
  registerCommand(registry, 'follow', middlewareLoggedIn(handlerFeedFollow));
  registerCommand(registry, 'following', middlewareLoggedIn(handlerGetFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerDeleteFeed));

  const argvs = process.argv.slice(2);
  if(argvs.length <= 0){
    throw new Error("There are no arguments passed in!");
    process.exit(1);
  }
  try{
  await runCommand(registry, argvs[0], ...argvs.slice(1));
  } catch (err){
    console.log(err instanceof Error ? err.message : err);
    process.exit(1);
  }
  process.exit(0);
}

main();
