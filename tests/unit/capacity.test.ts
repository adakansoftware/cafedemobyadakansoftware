import assert from 'node:assert/strict'
import test from 'node:test'
import { reservationFits } from '../../lib/cafe/capacity'
import { orderInput, validReservationTime } from '../../lib/cafe/validation'
const at = (time: string) => new Date(`2026-12-10T${time}:00+03:00`)

test('capacity uses concurrent occupancy, not all guests across the requested window', () => {
  const bookings = [{ startsAt: at('08:00'), guests: 2 }, { startsAt: at('10:00'), guests: 2 }]
  assert.equal(reservationFits(at('09:00'), 2, 4, bookings), true)
  assert.equal(reservationFits(at('09:00'), 3, 4, bookings), false)
  assert.equal(reservationFits(at('09:30'), 2, 2, [bookings[0]]), true)
  assert.equal(reservationFits(at('09:00'), 5, 4, []), false)
  assert.equal(reservationFits(at('09:00'), 2, 4, [{ startsAt: at('09:00'), guests: 3 }]), false)
})

test('phone punctuation cannot replace digits and reservation slots require exact minutes', () => {
  const base = { name: 'Test User', phone: '(----------)', expectedTotalKurus: 100, idempotencyKey: '22222222-2222-4222-8222-222222222222', items: [{ productId: '11111111-1111-4111-8111-111111111111', quantity: 1 }] }
  assert.equal(orderInput.safeParse(base).success, false)
  assert.equal(orderInput.safeParse({ ...base, phone: '+90 555 111 22 33' }).success, true)
  assert.equal(validReservationTime('2026-12-10T09:00:01+03:00', at('07:00').getTime()), false)
})
