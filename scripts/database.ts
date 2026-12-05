import { existsSync } from 'node:fs'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { categoriesTable, products } from '../lib/db/schema'
import { categories } from '../content/site'
import { menu } from '../data/menu'
import { secureDatabaseUrl } from '../lib/db/url'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED
  if (!url) throw new Error('DATABASE_URL_UNPOOLED is required')
  if (new URL(url).hostname.includes('-pooler')) throw new Error('Migrations require a direct connection')
  const pool = new Pool({ connectionString: secureDatabaseUrl(url), max: 1 })
  try {
    const db = drizzle(pool)
    if (process.argv[2] === 'migrate') {
      await migrate(db, { migrationsFolder: './drizzle' })
      console.log('Migrations applied')
    } else if (process.argv[2] === 'seed') {
      await db.transaction(async (tx) => {
        for (const [position, name] of categories.filter((name) => name !== 'Hepsi').entries()) {
          await tx.insert(categoriesTable).values({ name, position }).onConflictDoNothing()
        }
        const rows = await tx.select().from(categoriesTable)
        for (const [position, item] of menu.entries()) {
          await tx.insert(products).values({
            name: item.name, description: item.description, priceKurus: Number(item.price.split(' ')[0]) * 100,
            categoryId: rows.find((row) => row.name === item.category)!.id, position,
          }).onConflictDoNothing()
        }
      })
      console.log('Demo menu seeded without overwriting existing products')
    } else throw new Error('Use migrate or seed')
    const version = await pool.query('SHOW server_version')
    console.log(`PostgreSQL ${version.rows[0].server_version}`)
  } finally { await pool.end() }
}
main().catch(() => { console.error('Database operation failed; verify configuration and migration files.'); process.exitCode = 1 })
