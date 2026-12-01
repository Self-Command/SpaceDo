import "server-only"

import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema"

function createDb() {
  const databaseUrl = process.env.DATABASE_URL?.trim()

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured")
  }

  const client = postgres(databaseUrl, { max: 10, prepare: false })
  return drizzle(client, { schema, casing: "snake_case" })
}

type Db = ReturnType<typeof createDb>

// One pool per process (also survives hot reloads in development). Created on
// first use so `next build` never needs a database connection.
const globalForDb = globalThis as unknown as { db?: Db }

export function getDb(): Db {
  globalForDb.db ??= createDb()
  return globalForDb.db
}

export { schema }
