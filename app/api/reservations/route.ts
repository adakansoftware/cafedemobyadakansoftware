import { failure, json, readMutation, requestAddress } from '@/lib/cafe/http'
import { requestReservation } from '@/lib/cafe/requests'
export async function POST(request: Request) {
  try { return json(await requestReservation(await readMutation(request), requestAddress(request)), 201) }
  catch (error) { return failure(error) }
}
