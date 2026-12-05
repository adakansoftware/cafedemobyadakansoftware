import 'server-only'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { attachDatabasePool } from '@vercel/functions'
import * as schema from './schema'
import { secureDatabaseUrl } from './url'

const globalDatabase = globalThis as unknown as { cafePool?: Pool }
export function database() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
  if (!globalDatabase.cafePool) {
    const pool = new Pool({ connectionString: secureDatabaseUrl(process.env.DATABASE_URL), max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000, statement_timeout: 15_000 })
    pool.on('error', () => console.error('Database pool connection failed'))
    if (process.env.VERCEL) attachDatabasePool(pool)
    globalDatabase.cafePool = pool
  }
  return drizzle(globalDatabase.cafePool, { schema })
}
