import assert from 'node:assert/strict'
import test from 'node:test'
import { readMutation, json } from '../../lib/cafe/http'
import { secureDatabaseUrl } from '../../lib/db/url'

test('mutation boundary rejects missing origin, malformed JSON and oversized Unicode payload', async () => {
  const request = (body: string, origin = 'https://cafe.invalid', contentType = 'application/json') => new Request('https://cafe.invalid/api/orders', { method: 'POST', headers: { Origin: origin, 'Content-Type': contentType }, body })
  await assert.rejects(readMutation(request('{}', '')), { status: 403 })
  await assert.rejects(readMutation(request('{}', 'https://evil.invalid')), { status: 403 })
  await assert.rejects(readMutation(request('{}', undefined, 'text/plain')), { status: 415 })
  await assert.rejects(readMutation(request('{}', undefined, 'application/json-invalid')), { status: 415 })
  assert.deepEqual(await readMutation(request('{}', undefined, 'Application/JSON; charset=utf-8')), {})
  await assert.rejects(readMutation(request('{')), { status: 400 })
  await assert.rejects(readMutation(request(JSON.stringify({ note: 'ş'.repeat(9000) }))), { status: 413 })
  assert.deepEqual(await readMutation(request('{"ok":true}')), { ok: true })
  assert.equal(json({}).headers.get('cache-control'), 'no-store')
})

test('database TLS requires certificate and hostname validation', () => {
  const url = new URL(secureDatabaseUrl('postgresql://user:pass@localhost/db?sslmode=require&uselibpqcompat=true'))
  assert.equal(url.searchParams.get('sslmode'), 'verify-full')
  assert.equal(url.searchParams.has('uselibpqcompat'), false)
})
