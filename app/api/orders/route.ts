import { failure, json, readMutation, requestAddress } from '@/lib/cafe/http'
import { placeOrder } from '@/lib/cafe/requests'
export async function POST(request: Request) {
  try { return json(await placeOrder(await readMutation(request), requestAddress(request)), 201) }
  catch (error) { return failure(error) }
}
