import { sql } from 'drizzle-orm'
import { pgSchema, uuid, text, integer, boolean, timestamp, jsonb, check, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const cafe = pgSchema('cafe')
const createdAt = () => timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
export const categoriesTable = cafe.table('categories', {
  id: uuid('id').defaultRandom().primaryKey(), name: text('name').notNull(),
  position: integer('position').default(0).notNull(), active: boolean('active').default(true).notNull(),
  version: integer('version').default(1).notNull(),
}, (t) => [uniqueIndex('category_name_unique').on(t.name)])
export const products = cafe.table('products', {
  id: uuid('id').defaultRandom().primaryKey(), categoryId: uuid('category_id').references(() => categoriesTable.id).notNull(),
  name: text('name').notNull(), description: text('description').default('').notNull(), priceKurus: integer('price_kurus').notNull(),
  position: integer('position').default(0).notNull(), active: boolean('active').default(true).notNull(), version: integer('version').default(1).notNull(),
}, (t) => [check('positive_price', sql`${t.priceKurus} >= 100 AND ${t.priceKurus} <= 10000000`), index('product_category').on(t.categoryId), uniqueIndex('product_name_unique').on(t.name)])
export const orders = cafe.table('orders', {
  id: uuid('id').defaultRandom().primaryKey(), name: text('name').notNull(), phone: text('phone').notNull(), note: text('note').default('').notNull(),
  status: text('status').default('pending').notNull(), totalKurus: integer('total_kurus').notNull(),
  paymentMethod: text('payment_method').default('on_site').notNull(), paymentStatus: text('payment_status').default('unpaid').notNull(),
  idempotencyKey: uuid('idempotency_key').notNull().unique(), requestHash: text('request_hash').notNull(),
  version: integer('version').default(1).notNull(), createdAt: createdAt(),
}, (t) => [check('order_total_positive', sql`${t.totalKurus} > 0`), check('order_status_valid', sql`${t.status} IN ('pending','accepted','preparing','ready','completed','cancelled')`), check('payment_status_valid', sql`${t.paymentStatus} IN ('unpaid','paid','refunded')`), index('order_created').on(t.createdAt)])
export const orderItems = cafe.table('order_items', {
  id: uuid('id').defaultRandom().primaryKey(), orderId: uuid('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(), productName: text('product_name').notNull(),
  quantity: integer('quantity').notNull(), unitPriceKurus: integer('unit_price_kurus').notNull(),
}, (t) => [check('item_quantity_valid', sql`${t.quantity} BETWEEN 1 AND 20`), check('item_price_positive', sql`${t.unitPriceKurus} > 0`), index('item_order').on(t.orderId)])
export const reservations = cafe.table('reservations', {
  id: uuid('id').defaultRandom().primaryKey(), name: text('name').notNull(), phone: text('phone').notNull(), note: text('note').default('').notNull(),
  guests: integer('guests').notNull(), startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  status: text('status').default('pending').notNull(), idempotencyKey: uuid('idempotency_key').notNull().unique(), requestHash: text('request_hash').notNull(),
  version: integer('version').default(1).notNull(), createdAt: createdAt(),
}, (t) => [check('reservation_guests_valid', sql`${t.guests} BETWEEN 1 AND 12`), check('reservation_status_valid', sql`${t.status} IN ('pending','confirmed','declined','cancelled')`), index('reservation_date').on(t.startsAt)])
export const paymentAttempts = cafe.table('payment_attempts', {
  id: uuid('id').defaultRandom().primaryKey(), orderId: uuid('order_id').references(() => orders.id).notNull(),
  provider: text('provider').notNull(), providerReference: text('provider_reference').unique(),
  amountKurus: integer('amount_kurus').notNull(), currency: text('currency').default('TRY').notNull(),
  status: text('status').default('pending').notNull(), createdAt: createdAt(),
}, (t) => [check('attempt_amount_positive', sql`${t.amountKurus} > 0`), check('attempt_status_valid', sql`${t.status} IN ('pending','succeeded','failed','refunded')`), index('attempt_order').on(t.orderId)])
export const auditLogs = cafe.table('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(), actorId: text('actor_id').notNull(), action: text('action').notNull(),
  entityId: uuid('entity_id').notNull(), details: jsonb('details').notNull().default({}), createdAt: createdAt(),
}, (t) => [index('audit_created').on(t.createdAt)])
export const rateLimits = cafe.table('rate_limits', {
  key: text('key').primaryKey(), count: integer('count').notNull(), expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, (t) => [index('rate_expiry').on(t.expiresAt)])
