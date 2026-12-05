import 'server-only'
import { createHash, createHmac } from 'node:crypto'
import { and, eq, inArray, lt, sql } from 'drizzle-orm'
import { database } from '../db/client'
import { categoriesTable, products, orders, orderItems, reservations, rateLimits } from '../db/schema'
import { orderInput, reservationInput, validReservationTime } from './validation'
import { HttpError } from './http'

function hash(value: unknown) { return createHash('sha256').update(JSON.stringify(value)).digest('hex') }
async function rateLimit(identity: string, limit: number, windowSeconds: number) {
  const tx = database()
  const secret = process.env.RATE_LIMIT_SECRET
  if (!secret) throw new HttpError(503, 'İstek güvenliği yapılandırılmamış.')
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000))
  const key = createHmac('sha256', secret).update(`${identity}:${bucket}`).digest('hex')
  const expiresAt = new Date((bucket + 1) * windowSeconds * 1000)
  await tx.delete(rateLimits).where(lt(rateLimits.expiresAt, new Date()))
  const [row] = await tx.insert(rateLimits).values({ key, count: 1, expiresAt })
    .onConflictDoUpdate({ target: rateLimits.key, set: { count: sql`${rateLimits.count} + 1` } }).returning()
  if (row.count > limit) throw new HttpError(429, 'Çok fazla talep. Bir süre sonra tekrar deneyin.')
}
export async function placeOrder(body: unknown, address: string) {
  const input = orderInput.parse(body)
  const requestHash = hash(input)
  if (process.env.CAFE_DATA_MODE === 'fixture') throw new HttpError(503, 'Demo görünümünde sipariş kaydı kapalı.')
  const [existing] = await database().select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey))
  if (existing) {
    if (existing.requestHash !== requestHash) throw new HttpError(409, 'Bu işlem anahtarı farklı bir talepte kullanılmış.')
    return { id: existing.id, totalKurus: existing.totalKurus, status: existing.status }
  }
  // Commit attempt counters before business validation so a rejected total cannot undo them.
  await rateLimit(`order:ip:${address}`, 20, 60)
  await rateLimit(`order:phone:${input.phone}`, 6, 3600)
  return database().transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`)
    const [previous] = await tx.select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey))
    if (previous) {
      if (previous.requestHash !== requestHash) throw new HttpError(409, 'Bu işlem anahtarı farklı bir talepte kullanılmış.')
      return { id: previous.id, totalKurus: previous.totalKurus, status: previous.status }
    }
    const rows = await tx.select({ id: products.id, name: products.name, priceKurus: products.priceKurus }).from(products)
      .innerJoin(categoriesTable, eq(products.categoryId, categoriesTable.id))
      .where(and(inArray(products.id, input.items.map((item) => item.productId)), eq(products.active, true), eq(categoriesTable.active, true)))
      .for('share')
    if (rows.length !== input.items.length) throw new HttpError(409, 'Bazı ürünler artık mevcut değil. Menüyü yenileyin.')
    const lines = input.items.map((item) => { const product = rows.find((row) => row.id === item.productId)!; return { productId: product.id, productName: product.name, unitPriceKurus: product.priceKurus, quantity: item.quantity } })
    const totalKurus = lines.reduce((sum, item) => sum + item.unitPriceKurus * item.quantity, 0)
    if (totalKurus > 100_000_000) throw new HttpError(400, 'Sipariş tutarı sınırı aşıldı.')
    if (totalKurus !== input.expectedTotalKurus) throw new HttpError(409, 'Fiyat değişmiş. Sayfayı yenileyip güncel tutarı kontrol edin.')
    const [order] = await tx.insert(orders).values({ name: input.name, phone: input.phone, note: input.note, totalKurus, idempotencyKey: input.idempotencyKey, requestHash }).returning()
    await tx.insert(orderItems).values(lines.map((line) => ({ ...line, orderId: order.id })))
    return { id: order.id, totalKurus, status: order.status }
  })
}
export async function requestReservation(body: unknown, address: string) {
  const input = reservationInput.parse(body)
  const requestHash = hash(input)
  if (process.env.CAFE_DATA_MODE === 'fixture') throw new HttpError(503, 'Demo görünümünde rezervasyon kaydı kapalı.')
  const [existing] = await database().select().from(reservations).where(eq(reservations.idempotencyKey, input.idempotencyKey))
  if (existing) {
    if (existing.requestHash !== requestHash) throw new HttpError(409, 'Bu işlem anahtarı farklı bir talepte kullanılmış.')
    return { id: existing.id, status: existing.status }
  }
  await rateLimit(`reservation:ip:${address}`, 20, 60)
  await rateLimit(`reservation:phone:${input.phone}`, 6, 3600)
  return database().transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`)
    const [previous] = await tx.select().from(reservations).where(eq(reservations.idempotencyKey, input.idempotencyKey))
    if (previous) {
      if (previous.requestHash !== requestHash) throw new HttpError(409, 'Bu işlem anahtarı farklı bir talepte kullanılmış.')
      return { id: previous.id, status: previous.status }
    }
    if (!validReservationTime(input.startsAt)) throw new HttpError(400, 'En az 1 saat sonrası için, 08.00–21.30 arasında yarım saatlik bir aralık seçin. En fazla 90 gün ileri tarih kabul edilir.')
    const [row] = await tx.insert(reservations).values({ ...input, startsAt: new Date(input.startsAt), requestHash }).returning()
    return { id: row.id, status: row.status }
  })
}
