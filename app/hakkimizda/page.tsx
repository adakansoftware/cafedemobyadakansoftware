import Link from 'next/link'
import type { Metadata } from 'next'
import { InfoPage } from '../../components/info-page'
import { site } from '../../content/site'

export const metadata: Metadata = {
  title: 'Hakkımızda | Adakan Kafe',
  description: 'Adakan Kafe: kahve, kahvaltı ve birlikte geçirilen zaman.',
}

export default function AboutPage() {
  return <InfoPage title="Bir arada." kicker="HAKKIMIZDA"><article className="info-copy"><p>{site.about}</p><p>Bir fincan kahve, paylaşılan bir masa ya da günün ortasında verilen kısa bir mola. Adakan&apos;da her şeyin merkezinde birlikte geçirilen zaman var.</p><Link className="receipt-link" href="/#menu">Menüye göz at <span aria-hidden="true">↗</span></Link></article></InfoPage>
}
