/**
 * Application entry point and command wiring.
 *
 * Parses process arguments, dispatches a registered command, and exits with
 * the appropriate status for success or failure.
 */
import { receiveMessageOnPort } from "worker_threads";
import {
  handlerLogin,
  registerCommand,
  runCommand,
  type CommandsRegistry,
} from "./config";
import { 
  getUsers,
  register,
  reset,       
 } from "./lib/db/queries/users";

/** Runs the CLI using the command arguments supplied to the process. */
async function main() {
  const registry: CommandsRegistry = {};

  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", register); 
  registerCommand(registry, "reset", reset);
  registerCommand(registry, "users", getUsers);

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
