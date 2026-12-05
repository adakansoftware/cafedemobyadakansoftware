import 'server-only'
import { and, asc, desc, eq, gt, inArray, lt, sql } from 'drizzle-orm'
import { revalidateTag } from 'next/cache'
import { z } from 'zod'
import { database } from '../db/client'
import { products, categoriesTable, orders, orderItems, reservations, auditLogs } from '../db/schema'
import { categoryInput, productInput, orderStatuses, reservationStatuses, canTransitionOrder, canTransitionReservation } from './validation'
import { HttpError } from './http'
import { reservationFits } from './capacity'

export const entities = ['products', 'categories', 'orders', 'reservations', 'audit'] as const
export type Entity = typeof entities[number]
export async function adminList(entity: Entity, page: number) {
  const db = database()
  const offset = page * 50
  switch (entity) {
    case 'products': return db.select().from(products).orderBy(asc(products.position), asc(products.id)).limit(50).offset(offset)
    case 'categories': return db.select().from(categoriesTable).orderBy(asc(categoriesTable.position), asc(categoriesTable.id)).limit(50).offset(offset)
    case 'reservations': return db.select().from(reservations).orderBy(desc(reservations.createdAt), asc(reservations.id)).limit(50).offset(offset)
    case 'audit': return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt), asc(auditLogs.id)).limit(50).offset(offset)
    case 'orders': {
      const rows = await db.select().from(orders).orderBy(desc(orders.createdAt), asc(orders.id)).limit(50).offset(offset)
      if (!rows.length) return []
      const items = await db.select().from(orderItems).where(inArray(orderItems.orderId, rows.map((order) => order.id)))
      return rows.map((order) => ({ ...order, items: items.filter((item) => item.orderId === order.id) }))
    }
  }
}
export async function adminCreate(entity: Entity, input: unknown, actorId: string) {
  if (entity !== 'products' && entity !== 'categories') throw new HttpError(405, 'Bu kayıt türü buradan oluşturulamaz.')
  const data = entity === 'products' ? productInput.parse(input) : categoryInput.parse(input)
  const row = await database().transaction(async (tx) => {
    const [created] = entity === 'products'
      ? await tx.insert(products).values(productInput.parse(data)).returning()
      : await tx.insert(categoriesTable).values(categoryInput.parse(data)).returning()
    await tx.insert(auditLogs).values({ actorId, action: `${entity}.create`, entityId: created.id })
    return created
  })
  revalidateTag('cafe-menu', { expire: 0 })
  return row
}
export async function adminUpdate(entity: Entity, body: unknown, actorId: string) {
  const envelope = z.object({ id: z.uuid(), version: z.number().int().positive(), data: z.unknown() }).strict().parse(body)
  const { id, version } = envelope
  const result = await database().transaction(async (tx) => {
    if (entity === 'products' || entity === 'categories') {
      const rows = entity === 'products'
        ? await tx.update(products).set({ ...productInput.parse(envelope.data), version: version + 1 }).where(and(eq(products.id, id), eq(products.version, version))).returning()
        : await tx.update(categoriesTable).set({ ...categoryInput.parse(envelope.data), version: version + 1 }).where(and(eq(categoriesTable.id, id), eq(categoriesTable.version, version))).returning()
      if (!rows[0]) throw new HttpError(409, 'Kayıt değişmiş veya silinmiş. Listeyi yenileyin.')
      await tx.insert(auditLogs).values({ actorId, action: `${entity}.update`, entityId: id, details: { version: version + 1 } })
      return rows[0]
    }
    if (entity === 'orders') {
      const data = z.object({ status: z.enum(orderStatuses).optional(), paymentStatus: z.enum(['paid', 'refunded']).optional() }).strict()
        .refine((value) => Boolean(value.status) !== Boolean(value.paymentStatus), 'Tek işlem seçin.').parse(envelope.data)
      const [current] = await tx.select().from(orders).where(eq(orders.id, id)).for('update')
      if (!current || current.version !== version) throw new HttpError(409, 'Sipariş değişmiş. Listeyi yenileyin.')
      if (data.status && !canTransitionOrder(current.status, data.status)) throw new HttpError(409, 'Geçersiz sipariş durumu.')
      if (data.paymentStatus === 'paid' && (current.paymentStatus !== 'unpaid' || ['pending', 'cancelled'].includes(current.status))) throw new HttpError(409, 'Bu sipariş için tahsilat kaydedilemez.')
      if (data.paymentStatus === 'refunded' && current.paymentStatus !== 'paid') throw new HttpError(409, 'Yalnız tahsil edilmiş ödeme iade kaydına alınabilir.')
      if (data.status === 'cancelled' && current.paymentStatus === 'paid') throw new HttpError(409, 'Tahsil edilmiş sipariş için önce işletmeyle iade sürecini tamamlayın.')
      const [updated] = await tx.update(orders).set({ ...data, version: version + 1 }).where(eq(orders.id, id)).returning()
      await tx.insert(auditLogs).values({ actorId, action: data.paymentStatus === 'refunded' ? 'orders.payment_refunded' : data.paymentStatus ? 'orders.payment_received' : 'orders.status', entityId: id, details: { from: current.status, previousPaymentStatus: current.paymentStatus, ...data } })
      return updated
    }
    if (entity === 'reservations') {
      const data = z.object({ status: z.enum(reservationStatuses) }).strict().parse(envelope.data)
      await tx.execute(sql`SELECT pg_advisory_xact_lock(71042026)`)
      const [current] = await tx.select().from(reservations).where(eq(reservations.id, id)).for('update')
      if (!current || current.version !== version) throw new HttpError(409, 'Rezervasyon değişmiş. Listeyi yenileyin.')
      if (!canTransitionReservation(current.status, data.status)) throw new HttpError(409, 'Geçersiz rezervasyon durumu.')
      if (data.status === 'confirmed') {
        if (current.startsAt.getTime() < Date.now()) throw new HttpError(409, 'Geçmiş rezervasyon onaylanamaz.')
        const capacity = Number(process.env.RESERVATION_CAPACITY ?? 40)
        if (!Number.isSafeInteger(capacity) || capacity < 1) throw new HttpError(503, 'Kapasite yapılandırılmamış.')
        const bookings = await tx.select({ startsAt: reservations.startsAt, guests: reservations.guests }).from(reservations)
          .where(and(eq(reservations.status, 'confirmed'), lt(reservations.startsAt, new Date(current.startsAt.getTime() + 90 * 60_000)), gt(reservations.startsAt, new Date(current.startsAt.getTime() - 90 * 60_000))))
        if (!reservationFits(current.startsAt, current.guests, capacity, bookings)) throw new HttpError(409, 'Bu zaman aralığında kapasite dolu.')
      }
      const [updated] = await tx.update(reservations).set({ status: data.status, version: version + 1 }).where(eq(reservations.id, id)).returning()
      await tx.insert(auditLogs).values({ actorId, action: 'reservations.status', entityId: id, details: { from: current.status, to: data.status } })
      return updated
    }
    throw new HttpError(405, 'Bu kayıt değiştirilemez.')
  })
  if (entity === 'products' || entity === 'categories') revalidateTag('cafe-menu', { expire: 0 })
  return result
}
