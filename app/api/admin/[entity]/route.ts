import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/server'
import { adminList, adminCreate, adminUpdate, entities } from '@/lib/cafe/admin'
import { failure, json, readMutation } from '@/lib/cafe/http'
type Context = { params: Promise<{ entity: string }> }
export async function GET(request: Request, context: Context) {
  try {
    await requireAdmin()
    const entity = z.enum(entities).parse((await context.params).entity)
    const page = z.coerce.number().int().min(0).max(200).parse(new URL(request.url).searchParams.get('page') ?? 0)
    return json(await adminList(entity, page))
  } catch (error) { return failure(error) }
}
export async function POST(request: Request, context: Context) {
  try {
    const actor = await requireAdmin()
    return json(await adminCreate(z.enum(entities).parse((await context.params).entity), await readMutation(request), actor), 201)
  } catch (error) { return failure(error) }
}
export async function PATCH(request: Request, context: Context) {
  try {
    const actor = await requireAdmin()
    return json(await adminUpdate(z.enum(entities).parse((await context.params).entity), await readMutation(request), actor))
  } catch (error) { return failure(error) }
}
