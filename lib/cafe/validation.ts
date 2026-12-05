import { z } from 'zod'
import { normalizePhone } from './phone'

const uuid = z.uuid().transform((value) => value.toLowerCase())

const contact = {
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{10,20}$/).refine((value) => {
    const digits = value.replace(/\D/g, '').length
    return digits >= 10 && digits <= 15
  }, 'Geçerli telefon numarası girin.').transform(normalizePhone),
  note: z.string().trim().max(500).default(''),
  idempotencyKey: uuid,
}
export const orderInput = z.object({
  ...contact,
  expectedTotalKurus: z.number().int().positive().max(100_000_000),
  items: z.array(z.object({ productId: uuid, quantity: z.number().int().min(1).max(20) }).strict()).min(1).max(30),
}).strict().refine((value) => new Set(value.items.map((item) => item.productId)).size === value.items.length, 'Aynı ürün bir kez gönderilmeli.')
export const reservationInput = z.object({
  ...contact,
  guests: z.number().int().min(1).max(12),
  startsAt: z.iso.datetime({ offset: true }),
}).strict()
export const productInput = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300),
  categoryId: uuid,
  priceKurus: z.number().int().min(100).max(10_000_000),
  active: z.boolean(),
  position: z.number().int().min(0).max(10000),
}).strict()
export const categoryInput = z.object({
  name: z.string().trim().min(2).max(80).refine((value) => value !== 'Hepsi', 'Bu ad filtre için ayrılmıştır.'),
  position: z.number().int().min(0).max(10000),
  active: z.boolean(),
}).strict()
export const orderStatuses = ['pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled'] as const
export const reservationStatuses = ['pending', 'confirmed', 'declined', 'cancelled'] as const
export function canTransitionOrder(from: string, to: string) {
  const transitions: Record<string, readonly string[]> = {
    pending: ['accepted', 'cancelled'], accepted: ['preparing', 'cancelled'],
    preparing: ['ready', 'cancelled'], ready: ['completed', 'cancelled'], completed: [], cancelled: [],
  }
  return transitions[from]?.includes(to) ?? false
}
export function canTransitionReservation(from: string, to: string) {
  return (from === 'pending' && ['confirmed', 'declined', 'cancelled'].includes(to)) || (from === 'confirmed' && to === 'cancelled')
}
export function validReservationTime(iso: string, now = Date.now()) {
  const date = new Date(iso)
  const time = date.getTime()
  if (!Number.isFinite(time) || time < now + 60 * 60_000 || time > now + 90 * 86400_000) return false
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value)
  return hour >= 8 && (hour < 21 || (hour === 21 && minute <= 30)) && minute % 30 === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0
}
export function formatPrice(kurus: number) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(kurus / 100)} ₺`
}
export type PublicProduct = { id: string; name: string; description: string; price: string; priceKurus: number; category: string }
export type PublicMenu = { categories: string[]; items: PublicProduct[] }
