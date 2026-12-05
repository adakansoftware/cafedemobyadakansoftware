import 'server-only'
import { and, asc, eq } from 'drizzle-orm'
import { unstable_cache } from 'next/cache'
import { database } from '../db/client'
import { categoriesTable, products } from '../db/schema'
import { menu } from '../../data/menu'
import { categories } from '../../content/site'
import { formatPrice, type PublicMenu } from './validation'

const readMenu = unstable_cache(async (): Promise<PublicMenu> => {
  const db = database()
  const categoryRows = await db.select().from(categoriesTable).where(eq(categoriesTable.active, true)).orderBy(asc(categoriesTable.position), asc(categoriesTable.name))
  const rows = await db.select({ id: products.id, name: products.name, description: products.description, priceKurus: products.priceKurus, category: categoriesTable.name })
    .from(products).innerJoin(categoriesTable, eq(products.categoryId, categoriesTable.id))
    .where(and(eq(products.active, true), eq(categoriesTable.active, true))).orderBy(asc(products.position), asc(products.name))
  return { categories: ['Hepsi', ...categoryRows.map((row) => row.name)], items: rows.map((row) => ({ ...row, price: formatPrice(row.priceKurus) })) }
}, ['cafe-menu-v1'], { revalidate: 60, tags: ['cafe-menu'] })
export async function publicMenu(): Promise<PublicMenu> {
  if (process.env.CAFE_DATA_MODE === 'fixture') return {
    categories: [...categories], items: menu.map((item, index) => ({ ...item, id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`, priceKurus: Number(item.price.split(' ')[0]) * 100 })),
  }
  return readMenu()
}
