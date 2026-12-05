import { z } from 'zod'

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export async function readMutation(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) throw new HttpError(403, 'İstek kaynağı geçersiz.')
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') throw new HttpError(415, 'JSON gerekli.')
  const reader = request.body?.getReader()
  if (!reader) throw new HttpError(400, 'İstek boş.')
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 16_384) { await reader.cancel(); throw new HttpError(413, 'İstek çok büyük.') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown }
  catch { throw new HttpError(400, 'Geçersiz JSON.') }
}
export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}
export function failure(error: unknown) {
  if (error instanceof HttpError) return json({ error: error.message }, error.status)
  if (error instanceof z.ZodError) return json({ error: 'Alanları kontrol edin.', fields: error.issues.map((item) => ({ path: item.path.join('.'), message: item.message })) }, 400)
  const cause = error instanceof Error && 'cause' in error ? error.cause : error
  if (cause && typeof cause === 'object' && 'code' in cause) {
    if (cause.code === '23505') return json({ error: 'Bu isimde kayıt zaten var.' }, 409)
    if (cause.code === '23503') return json({ error: 'Bağlı kayıt bulunamadı. Listeyi yenileyin.' }, 400)
  }
  console.error('Cafe request failed', { type: error instanceof Error ? error.name : 'unknown' })
  return json({ error: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.' }, 503)
}
export function requestAddress(request: Request) {
  return process.env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown' : 'local'
}
