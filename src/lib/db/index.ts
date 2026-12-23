/**
 * Configures the PostgreSQL connection and exports the shared Drizzle client.
 *
 * Configuration is read at module load time, so db_url must exist before this
 * module is imported.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";
import { readConfig } from "../../config";

const config = readConfig();
const conn = postgres(config.dbUrl);
export const db = drizzle(conn, { schema });