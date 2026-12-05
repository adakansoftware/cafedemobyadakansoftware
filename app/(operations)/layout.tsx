import Link from 'next/link'
import type { Metadata } from 'next'
import './operations.css'
export const metadata: Metadata = { robots: { index: false, follow: false } }
export default function OperationsLayout({ children }: { children: React.ReactNode }) {
  return <main className="ops-shell"><header className="ops-header"><Link href="/" className="ops-brand">ADAKAN KAFE</Link><nav aria-label="İşlemler"><Link href="/">Ana sayfa</Link><Link href="/siparis">Sipariş</Link><Link href="/rezervasyon">Rezervasyon</Link><Link href="/admin">Yönetim</Link></nav></header><div className="ops-content">{children}</div></main>
}
