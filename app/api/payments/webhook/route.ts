import { json } from '@/lib/cafe/http'
// Reject all callbacks until a provider and signature verification are configured.
export async function POST() { return json({ error: 'Ödeme sağlayıcısı bağlı değil.' }, 503) }
