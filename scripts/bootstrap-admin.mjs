import { existsSync, readFileSync, appendFileSync, writeFileSync } from 'node:fs'
import { randomBytes, randomUUID } from 'node:crypto'

process.loadEnvFile('.env.local')
const viewer = process.argv.includes('--viewer')
const file = viewer ? '.env.viewer.local' : '.env.admin.local'
if (existsSync(file)) throw new Error('Temporary account already exists; use its local credentials or rotate deliberately.')
if (!process.env.NEON_AUTH_BASE_URL) throw new Error('Configure Neon Auth first')
const email = `yonetici-${randomUUID().slice(0, 8)}@cafe.invalid`
const password = randomBytes(32).toString('base64url')
const response = await fetch(`${process.env.NEON_AUTH_BASE_URL}/sign-up/email`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
  body: JSON.stringify({ name: 'Geçici Kafe Yöneticisi', email, password }),
})
const data = await response.json()
if (!response.ok || !data.user?.id) { console.error(`Admin bootstrap failed (${response.status}); ${data.code ?? 'auth configuration error'}`); process.exit(1) }
const prefix = viewer ? 'VIEWER_TEST' : 'ADMIN_TEST'
writeFileSync(file, `${prefix}_EMAIL=${email}\n${prefix}_PASSWORD=${password}\n${prefix}_USER_ID=${data.user.id}\n`, { mode: 0o600 })
if (viewer) { console.log('Non-admin test account stored in ignored local file.'); process.exit(0) }
let env = readFileSync('.env.local', 'utf8').replace(/^ADMIN_USER_IDS=.*\r?\n?/m, '')
env += `\nADMIN_USER_IDS=${data.user.id}\n`
writeFileSync('.env.local', env, { mode: 0o600 })
for (const key of ['NEON_AUTH_COOKIE_SECRET', 'RATE_LIMIT_SECRET']) {
  if (!process.env[key]) appendFileSync('.env.local', `${key}=${randomBytes(32).toString('base64url')}\n`)
}
appendFileSync('.env.local', 'RESERVATION_CAPACITY=40\n')
console.log('Temporary administrator created. Credentials stored in ignored .env.admin.local; no email ownership assumed.')
