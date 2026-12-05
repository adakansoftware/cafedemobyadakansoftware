import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/server'
import { HttpError } from '@/lib/cafe/http'
import { AdminPanel } from '@/components/operations/admin-panel'
export const dynamic = 'force-dynamic'
export default async function AdminPage() {
  try { await requireAdmin() }
  catch (error) {
    if (error instanceof HttpError && error.status === 401) redirect('/admin/giris')
    return <><h1>Erişim yok.</h1><p>Bu hesap yönetici olarak tanımlı değil veya giriş servisi yapılandırılmamış.</p></>
  }
  return <><h1>Yönetim.</h1><AdminPanel /></>
}
