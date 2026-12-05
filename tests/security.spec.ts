import { expect, test } from '@playwright/test'

test('pages, missing routes and public assets send security headers', async ({ request }) => {
  for (const path of ['/', '/menu', '/hakkimizda', '/konum', '/iletisim', '/missing-security-check', '/icon.svg']) {
    const response = await request.get(path)
    expect(response.status()).toBe(path === '/missing-security-check' ? 404 : 200)
    const headers = response.headers()
    expect.soft(headers['x-frame-options'], path).toBe('SAMEORIGIN')
    expect.soft(headers['x-content-type-options'], path).toBe('nosniff')
    expect.soft(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin')
    expect.soft(headers['permissions-policy'], path).toBe('camera=(), microphone=(), geolocation=()')
    expect.soft(headers['content-security-policy'], path).toContain("frame-ancestors 'self'")
    expect.soft(headers['content-security-policy'], path).toContain("object-src 'none'")
    expect.soft(headers['content-security-policy'], path).toContain("base-uri 'self'")
    expect.soft(headers['content-security-policy'], path).toContain("form-action 'self'")
    expect.soft(headers['x-powered-by'], path).toBeUndefined()
  }
})

test('private project files cannot be downloaded', async ({ request }) => {
  for (const path of ['/.env', '/.env.local', '/.git/config', '/package.json', '/pnpm-lock.yaml', '/next.config.mjs']) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
})

test('fixture mode keeps authentication disconnected from the hosted service', async ({ request }) => {
  const session = await request.get('/api/auth/get-session')
  expect(session.status()).toBe(503)
  expect(session.headers()['cache-control']).toBe('no-store')
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const response = await request.fetch('/api/auth/sign-in/email', { method, data: {} })
    expect(response.status()).toBe(503)
    expect(await response.json()).toEqual({ error: 'Demo görünümünde giriş servisi kapalı.' })
  }
})
