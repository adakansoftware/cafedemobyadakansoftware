import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizePhone } from '../../lib/cafe/phone'
import { orderInput } from '../../lib/cafe/validation'

test('equivalent Turkish numbers use one identity without changing international numbers', () => {
  for (const value of ['0555 111 22 33', '5551112233', '+90 (555) 1112233', '905551112233', '00905551112233']) {
    assert.equal(normalizePhone(value), '+905551112233')
  }
  assert.equal(normalizePhone('+44 7700 900123'), '+447700900123')
  assert.equal(normalizePhone('004512345678'), '+4512345678')
  assert.equal(normalizePhone('004712345678'), '+4712345678')
})

test('UUID case is canonical before duplicate detection and database lookup', () => {
  const productId = 'AABBCCDD-1111-4111-8111-111111111111'
  const input = { name: 'Customer', phone: '05551112233', expectedTotalKurus: 100, idempotencyKey: productId, items: [{ productId, quantity: 1 }] }
  const parsed = orderInput.parse(input)
  assert.equal(parsed.items[0].productId, productId.toLowerCase())
  assert.equal(parsed.idempotencyKey, productId.toLowerCase())
  assert.equal(parsed.phone, '+905551112233')
  assert.equal(orderInput.safeParse({ ...input, items: [...input.items, { productId: productId.toLowerCase(), quantity: 1 }] }).success, false)
})
