import { failure, HttpError, readMutation } from '@/lib/cafe/http'
export async function POST(request: Request) {
  try { await readMutation(request); throw new HttpError(503, 'Online ödeme henüz etkin değil. Ödeme işletmede alınır.') }
  catch (error) { return failure(error) }
}
