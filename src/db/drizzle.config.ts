import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config();

const sqlHost = process.env.SQL_HOST;
const sqlDbName = process.env.SQL_DB_NAME;
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const user = process.env.SQL_ADMIN_USER;
const password = process.env.SQL_ADMIN_PASSWORD;

if (!sqlHost && !connectionString) {
  throw new Error("SQL_HOST must be set in environment variables.");
}
if (!connectionString && !sqlDbName) {
  throw new Error("SQL_DB_NAME must be set in environment variables.");
}
if (!connectionString && !user) {
  throw new Error("SQL_ADMIN_USER must be set in environment variables.");
}
if (!connectionString && !password) {
  throw new Error("SQL_ADMIN_PASSWORD must be set in environment variables.");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: (connectionString
    ? { url: connectionString }
    : {
        host: sqlHost,
        user: user,
        password: password,
        database: sqlDbName,
        ssl: false,
      }) as any,
  verbose: true,
});
