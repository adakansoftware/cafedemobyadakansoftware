import { authServer } from '@/lib/auth/server'
import { failure } from '@/lib/cafe/http'
export const dynamic = 'force-dynamic'
type Context = { params: Promise<{ path: string[] }> }
async function handle(request: Request, context: Context) {
  try {
    const handlers = authServer().handler()
    const method = request.method as keyof typeof handlers
    return await handlers[method](request, context)
  } catch (error) { return failure(error) }
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE }
