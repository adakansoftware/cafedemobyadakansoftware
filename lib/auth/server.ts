import 'server-only'
import { createNeonAuth } from '@neon/auth/next/server'
import { HttpError } from '../cafe/http'

let instance: ReturnType<typeof createNeonAuth> | undefined
export function authServer() {
  if (process.env.CAFE_DATA_MODE === 'fixture') throw new HttpError(503, 'Demo görünümünde giriş servisi kapalı.')
  const baseUrl = process.env.NEON_AUTH_BASE_URL
  const secret = process.env.NEON_AUTH_COOKIE_SECRET
  if (!baseUrl || !secret || secret.length < 32) throw new HttpError(503, 'Giriş servisi yapılandırılmamış.')
  instance ??= createNeonAuth({ baseUrl, cookies: { secret } })
  return instance
}
export async function requireAdmin() {
  if (process.env.CAFE_DATA_MODE === 'fixture') throw new HttpError(401, 'Giriş gerekli.')
  const { data: session, error } = await authServer().getSession()
  if (error || !session?.user) throw new HttpError(401, 'Giriş gerekli.')
  const allowed = (process.env.ADMIN_USER_IDS ?? '').split(',').map((value) => value.trim()).filter(Boolean)
  if (!allowed.includes(session.user.id)) throw new HttpError(403, 'Yönetici yetkisi gerekli.')
  return session.user.id
}
