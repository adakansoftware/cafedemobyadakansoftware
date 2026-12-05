import assert from 'node:assert/strict'
import test from 'node:test'
import { orderInput, productInput, canTransitionOrder, canTransitionReservation, validReservationTime, formatPrice } from '../../lib/cafe/validation'

test('rejects client prices, duplicate lines and invalid quantities', () => {
  const productId = '11111111-1111-4111-8111-111111111111'
  const value = { name: 'Test User', phone: '+905551112233', expectedTotalKurus: 10000, idempotencyKey: '22222222-2222-4222-8222-222222222222', items: [{ productId, quantity: 1 }] }
  assert.equal(orderInput.safeParse(value).success, true)
  assert.equal(orderInput.safeParse({ ...value, total: 1 }).success, false)
  assert.equal(orderInput.safeParse({ ...value, items: [...value.items, ...value.items] }).success, false)
  for (const quantity of [-1, 0, 1.5, 21]) assert.equal(orderInput.safeParse({ ...value, items: [{ productId, quantity }] }).success, false)
})
test('rejects negative prices and protects final states', () => {
  assert.equal(productInput.safeParse({ name: 'Test', description: '', categoryId: '11111111-1111-4111-8111-111111111111', priceKurus: -100, active: true, position: 0 }).success, false)
  assert.equal(canTransitionOrder('pending', 'completed'), false)
  assert.equal(canTransitionOrder('completed', 'pending'), false)
  assert.equal(canTransitionOrder('pending', 'accepted'), true)
  assert.equal(canTransitionReservation('confirmed', 'pending'), false)
  assert.equal(canTransitionReservation('pending', 'confirmed'), true)
})
test('uses Istanbul hours, half-hour slots and advance notice', () => {
  const now = Date.parse('2026-12-04T07:00:00+03:00')
  assert.equal(validReservationTime('2026-12-04T08:00:00+03:00', now), true)
  assert.equal(validReservationTime('2026-12-04T07:30:00+03:00', now), false)
  assert.equal(validReservationTime('2026-12-04T08:15:00+03:00', now), false)
  assert.equal(validReservationTime('2026-12-04T22:00:00+03:00', now), false)
  assert.equal(validReservationTime('2027-12-04T08:00:00+03:00', now), false)
  assert.equal(formatPrice(10000), '100 ₺')
  assert.equal(formatPrice(10050), '100,5 ₺')
})
