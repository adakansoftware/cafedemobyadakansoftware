import assert from 'node:assert/strict'
import test from 'node:test'
import { createSubmission } from '../../lib/cafe/submission'

test('lost response retries original payload and key without creating another request', async () => {
  const bodies: string[] = []
  const submit = createSubmission(async (_url, init) => {
    bodies.push(String(init?.body))
    if (bodies.length === 1) throw new Error('network lost')
    if (bodies.length === 2) return Response.json({ error: 'Too many requests' }, { status: 429 })
    return Response.json({ id: 'saved', totalKurus: 100 })
  })
  await assert.rejects(submit.send('/api/orders', { name: 'Original' }))
  assert.equal(submit.pending, true)
  await assert.rejects(submit.send('/api/orders', { name: 'Changed' }))
  assert.equal(submit.pending, true)
  assert.equal((await submit.send('/api/orders', { name: 'Changed' })).id, 'saved')
  assert.equal(bodies[0], bodies[1])
  assert.equal(bodies[0], bodies[2])
  assert.equal(submit.pending, false)
})

test('validation failure permits corrections; uncertain server errors retain original request', async () => {
  let status = 400
  const submit = createSubmission(async () => Response.json({ error: 'Invalid' }, { status }))
  await assert.rejects(submit.send('/api/reservations', { name: 'Bad' }))
  assert.equal(submit.pending, false)
  status = 503
  await assert.rejects(submit.send('/api/reservations', { name: 'Corrected' }))
  assert.equal(submit.pending, true)
  status = 429
  await assert.rejects(submit.send('/api/reservations', { name: 'Changed' }))
  assert.equal(submit.pending, true)
})
