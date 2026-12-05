import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { expect, test, type Page, type APIRequestContext } from '@playwright/test'
import { secureDatabaseUrl } from '../../lib/db/url'

const origin = 'http://localhost:3189'
const phone = () => `05${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`
const tracked = { orders: [] as string[], reservations: [] as string[], products: [] as string[], categories: [] as string[] }
const pool = new Pool({ connectionString: secureDatabaseUrl(process.env.DATABASE_URL_UNPOOLED!), max: 1 })
async function login(page: Page) {
  await page.goto('/admin/giris')
  await page.getByLabel('E-posta', { exact: true }).fill(process.env.ADMIN_TEST_EMAIL!)
  await page.getByLabel('Şifre', { exact: true }).fill(process.env.ADMIN_TEST_PASSWORD!)
  await page.getByRole('button', { name: 'Giriş yap', exact: true }).click()
  await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 })
  await expect(page.getByRole('heading', { name: 'Yönetim.' })).toBeVisible()
}
async function post(request: APIRequestContext, path: string, data: unknown) {
  return request.post(path, { headers: { Origin: origin }, data })
}
test.afterEach(async () => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const ids = Object.values(tracked).flat()
    if (ids.length) await client.query('DELETE FROM cafe.audit_logs WHERE entity_id = ANY($1::uuid[])', [ids])
    for (const table of ['orders', 'reservations', 'products', 'categories'] as const) {
      if (tracked[table].length) await client.query(`DELETE FROM cafe.${table} WHERE id = ANY($1::uuid[])`, [tracked[table]])
      tracked[table] = []
    }
    await client.query('COMMIT')
  } catch (error) { await client.query('ROLLBACK'); throw error }
  finally { client.release() }
})
test.afterAll(async () => { await pool.end() })

test('unauthorized access, cross-origin writes, oversized bodies and payments fail closed', async ({ request, page }) => {
  for (const entity of ['orders', 'reservations', 'products', 'categories', 'audit']) {
    expect((await request.get(`/api/admin/${entity}`)).status()).toBe(401)
  }
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/giris$/)
  expect((await request.post('/api/orders', { headers: { Origin: 'https://other.invalid' }, data: {} })).status()).toBe(403)
  expect((await post(request, '/api/orders', { note: 'x'.repeat(17000) })).status()).toBe(413)
  expect((await post(request, '/api/orders', {})).status()).toBe(400)
  expect((await request.get('/api/orders')).status()).toBe(405)
  expect((await request.get('/api/reservations')).status()).toBe(405)
  expect((await post(request, '/api/payments/checkout', {})).status()).toBe(503)
  expect((await post(request, '/api/payments/webhook', { status: 'paid' })).status()).toBe(503)
})

test('admin CRUD, server totals, concurrent idempotency and state transitions', async ({ page, request }) => {
  await login(page)
  const admin = page.request
  const name = `Test-${randomUUID().slice(0, 8)}`
  const categoryData = { name, position: 999, active: true }
  const categoryResponse = await post(admin, '/api/admin/categories', categoryData)
  expect(categoryResponse.status()).toBe(201)
  const category = await categoryResponse.json(); tracked.categories.push(category.id)
  expect((await post(admin, '/api/admin/categories', categoryData)).status()).toBe(409)
  const productData = { name, categoryId: category.id, description: 'Test record', priceKurus: 12345, position: 999, active: true }
  const productResponse = await post(admin, '/api/admin/products', productData)
  expect(productResponse.status()).toBe(201)
  const product = await productResponse.json(); tracked.products.push(product.id)
  await page.goto('/siparis')
  await expect(page.getByLabel(`${name} adet`, { exact: true })).toBeVisible()
  const input = { name: 'Test Customer', phone: phone(), note: '', expectedTotalKurus: 24690, items: [{ productId: product.id.toUpperCase(), quantity: 2 }], idempotencyKey: randomUUID() }
  const attempts = await Promise.all([post(request, '/api/orders', input), post(request, '/api/orders', input)])
  for (const response of attempts) expect(response.status()).toBe(201)
  const [first, second] = await Promise.all(attempts.map((response) => response.json()))
  tracked.orders.push(first.id)
  expect(first.id).toBe(second.id)
  expect(first.totalKurus).toBe(24690)
  const count = await pool.query('SELECT count(*)::int AS n FROM cafe.orders WHERE idempotency_key = $1', [input.idempotencyKey])
  expect(count.rows[0].n).toBe(1)
  expect((await post(request, '/api/orders', { ...input, name: 'Changed' })).status()).toBe(409)
  expect((await post(request, '/api/orders', { ...input, idempotencyKey: randomUUID(), expectedTotalKurus: 1 })).status()).toBe(409)
  const update = (data: unknown, version: number) => admin.patch('/api/admin/orders', { headers: { Origin: origin }, data: { id: first.id, version, data } })
  expect((await update({ status: 'completed' }, 1)).status()).toBe(409)
  expect((await update({ status: 'accepted' }, 1)).status()).toBe(200)
  expect((await update({ status: 'preparing' }, 1)).status()).toBe(409)
  expect((await update({ paymentStatus: 'paid' }, 2)).status()).toBe(200)
  expect((await update({ status: 'cancelled' }, 3)).status()).toBe(409)
  expect((await update({ paymentStatus: 'refunded' }, 3)).status()).toBe(200)
  expect((await update({ paymentStatus: 'refunded' }, 4)).status()).toBe(409)
  expect((await update({ status: 'cancelled' }, 4)).status()).toBe(200)
  await page.getByLabel(`${name} adet`, { exact: true }).fill('1')
  await page.getByLabel('Ad soyad').fill('Order Form Test')
  await page.getByLabel('Telefon').fill(phone())
  const saved = page.waitForResponse((response) => response.url().endsWith('/api/orders') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Sipariş talebi gönder' }).click()
  const savedResponse = await saved
  expect(savedResponse.status()).toBe(201)
  tracked.orders.push((await savedResponse.json()).id)
  await expect(page.getByRole('status')).toContainText('Sipariş talebin alındı.')
  const hidden = await admin.patch('/api/admin/products', { headers: { Origin: origin }, data: { id: product.id, version: 1, data: { ...productData, active: false } } })
  expect(hidden.status()).toBe(200)
  expect((await post(request, '/api/orders', { ...input, idempotencyKey: randomUUID() })).status()).toBe(409)
  await page.goto('/siparis')
  await expect(page.getByLabel(`${name} adet`, { exact: true })).toHaveCount(0)
  const audits = await pool.query('SELECT count(*)::int AS n FROM cafe.audit_logs WHERE entity_id = $1', [first.id])
  expect(audits.rows[0].n).toBeGreaterThanOrEqual(2)
})

test('reservation capacity is enforced and customer form creates a pending request', async ({ page, request }) => {
  await login(page)
  const day = new Date(Date.now() + 5 * 86400_000).toISOString().slice(0, 10)
  const base = { name: 'Reservation Test', phone: phone(), note: '', guests: 2, startsAt: `${day}T12:00:00+03:00` }
  const firstResponse = await post(request, '/api/reservations', { ...base, idempotencyKey: randomUUID() })
  expect(firstResponse.status()).toBe(201)
  const first = await firstResponse.json(); tracked.reservations.push(first.id)
  const secondResponse = await post(request, '/api/reservations', { ...base, idempotencyKey: randomUUID() })
  expect(secondResponse.status()).toBe(201)
  const second = await secondResponse.json(); tracked.reservations.push(second.id)
  const confirm = (id: string) => page.request.patch('/api/admin/reservations', { headers: { Origin: origin }, data: { id, version: 1, data: { status: 'confirmed' } } })
  const decisions = await Promise.all([confirm(first.id), confirm(second.id)])
  expect(decisions.map((response) => response.status()).sort()).toEqual([200, 409])
  await page.goto('/rezervasyon')
  await page.getByLabel('Ad soyad').fill('Form Reservation Test')
  await page.getByLabel('Telefon').fill(phone())
  await page.getByLabel('Tarih', { exact: true }).fill(day)
  await page.getByLabel('Saat (İstanbul)').selectOption('15:00')
  const saved = page.waitForResponse((response) => response.url().endsWith('/api/reservations') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Rezervasyon talebi gönder' }).click()
  const savedResponse = await saved
  expect(savedResponse.status()).toBe(201)
  const savedRow = await savedResponse.json(); tracked.reservations.push(savedRow.id)
  await expect(page.getByRole('status')).toContainText('henüz masa garantisi değildir')
})

test('admin session survives reload, panel edits a product, and sign-out revokes access', async ({ page }) => {
  await login(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Yönetim.' })).toBeVisible()
  await page.getByRole('button', { name: 'Ürünler', exact: true }).click()
  await page.getByRole('button', { name: 'Yeni ürün', exact: true }).click()
  const name = `Panel-${randomUUID().slice(0, 8)}`
  await page.getByLabel('Ad', { exact: true }).fill(name)
  await page.getByLabel('Fiyat (TL)').fill('123.45')
  const created = page.waitForResponse((response) => response.url().endsWith('/api/admin/products') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click()
  const response = await created
  expect(response.status()).toBe(201)
  const product = await response.json(); tracked.products.push(product.id)
  await expect(page.getByRole('status').filter({ hasText: 'Kaydedildi.' })).toHaveText('Kaydedildi.')
  await page.getByRole('button', { name: `${name} düzenle` }).click()
  const concurrent = await page.request.patch('/api/admin/products', { headers: { Origin: origin }, data: { id: product.id, version: product.version, data: { name, categoryId: product.categoryId, description: product.description, position: product.position, active: true, priceKurus: 12400 } } })
  expect(concurrent.status()).toBe(200)
  await page.getByRole('button', { name: 'Yenile', exact: true }).click()
  await expect(page.getByRole('row').filter({ hasText: name })).toContainText('124 ₺')
  await page.getByRole('button', { name: `${name} düzenle` }).click()
  await expect(page.getByLabel('Fiyat (TL)')).toHaveValue('124')
  await page.getByLabel('Fiyat (TL)').fill('125')
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click()
  await expect(page.getByRole('row').filter({ hasText: name })).toContainText('125 ₺')
  await page.getByRole('button', { name: 'Çıkış yap' }).click()
  await expect(page).toHaveURL(/\/admin\/giris$/)
  expect((await page.request.get('/api/admin/orders')).status()).toBe(401)
})

test('rejected order totals still consume the attempt budget', async ({ page, request }) => {
  await login(page)
  const products = await (await page.request.get('/api/admin/products')).json()
  const product = products.find((entry: { active: boolean }) => entry.active)
  const input = { name: 'Rejected Total Test', phone: phone(), note: '', expectedTotalKurus: 1, items: [{ productId: product.id, quantity: 1 }] }
  for (let index = 0; index < 6; index++) {
    expect((await post(request, '/api/orders', { ...input, idempotencyKey: randomUUID() })).status()).toBe(409)
  }
  expect((await post(request, '/api/orders', { ...input, idempotencyKey: randomUUID() })).status()).toBe(429)
})

for (const kind of ['orders', 'reservations'] as const) {
  test(`${kind} form freezes uncertain payload and retries the same request`, async ({ page }) => {
    const bodies: unknown[] = []
    await page.route(`**/api/${kind}`, async (route) => {
      bodies.push(route.request().postDataJSON())
      await route.fulfill({ status: bodies.length === 1 ? 503 : 201, contentType: 'application/json', body: JSON.stringify(bodies.length === 1 ? { error: 'Unavailable' } : { id: randomUUID(), totalKurus: 10000 }) })
    })
    await page.goto(kind === 'orders' ? '/siparis' : '/rezervasyon')
    await page.getByLabel('Ad soyad').fill('Retry Customer')
    await page.getByLabel('Telefon').fill(phone())
    if (kind === 'orders') await page.getByRole('spinbutton').first().fill('1')
    else await page.getByLabel('Tarih', { exact: true }).fill(new Date(Date.now() + 86400_000).toISOString().slice(0, 10))
    const button = page.getByRole('button', { name: kind === 'orders' ? 'Sipariş talebi gönder' : 'Rezervasyon talebi gönder' })
    await button.click()
    await expect(page.locator('form').getByRole('alert')).toContainText('Talebin sonucu doğrulanamadı')
    await expect(page.getByLabel('Ad soyad')).toBeDisabled()
    await expect(button).toBeEnabled()
    await button.click()
    await expect(page.getByRole('status')).toContainText('talebin alındı')
    expect(bodies).toHaveLength(2)
    expect(bodies[0]).toEqual(bodies[1])
  })
}

test('authenticated account without admin allowlist cannot access customer records', async ({ page }) => {
  await page.goto('/admin/giris')
  await page.getByLabel('E-posta', { exact: true }).fill(process.env.VIEWER_TEST_EMAIL!)
  await page.getByLabel('Şifre', { exact: true }).fill(process.env.VIEWER_TEST_PASSWORD!)
  await page.getByRole('button', { name: 'Giriş yap', exact: true }).click()
  await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 })
  for (const entity of ['orders', 'reservations', 'products', 'categories', 'audit']) {
    expect((await page.request.get(`/api/admin/${entity}`)).status()).toBe(403)
    expect((await post(page.request, `/api/admin/${entity}`, {})).status()).toBe(403)
    expect((await page.request.patch(`/api/admin/${entity}`, { headers: { Origin: origin }, data: {} })).status()).toBe(403)
  }
})

test('phone rate limit rejects seventh new reservation but permits idempotent retry', async ({ request }) => {
  const day = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10)
  const base = { name: 'Rate Test', phone: phone(), note: '', guests: 1, startsAt: `${day}T14:00:00+03:00` }
  const keys = Array.from({ length: 7 }, () => randomUUID())
  for (let index = 0; index < 6; index++) {
    const response = await post(request, '/api/reservations', { ...base, idempotencyKey: keys[index] })
    expect(response.status()).toBe(201)
    tracked.reservations.push((await response.json()).id)
  }
  expect((await post(request, '/api/reservations', { ...base, phone: `+90${base.phone.slice(1)}`, idempotencyKey: keys[6] })).status()).toBe(429)
  const retry = await post(request, '/api/reservations', { ...base, idempotencyKey: keys[0] })
  expect(retry.status()).toBe(201)
  expect((await retry.json()).id).toBe(tracked.reservations[0])
})
