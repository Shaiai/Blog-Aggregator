# Source layout

- `index.ts` parses CLI arguments and dispatches commands.
- `config.ts` owns persisted config, login, and command registration.
- `CommandHandler.ts` is reserved for future shared command-handler code.
- `lib/db/` contains the PostgreSQL connection, Drizzle schema, and queries.
- `lib/migrations/` contains generated SQL migrations and Drizzle metadata.
