import type { Metadata } from 'next'
import { connection } from 'next/server'
import { InfoPage } from '@/components/info-page'
import { MenuFilter } from '@/components/menu-filter'
import { publicMenu } from '@/lib/cafe/menu'

export const metadata: Metadata = { title: 'Menü — Adakan Kafe', description: 'Kahveler, soğuk içecekler, çaylar, tatlılar ve kahvaltılıklar. Adakan Kafe menüsü.' }

export default async function MenuPage() {
  if (process.env.CAFE_DATA_MODE !== 'fixture') await connection()
  const menu = await publicMenu()
  return <InfoPage title="Menü" kicker="BUGÜN NE ALIRSIN?" className="menu-page">
    <section id="menu" aria-label="Kafe menüsü">
      <MenuFilter {...menu} />
      <p className="menu-note">Alerjen bilgisi ve günün seçenekleri için bize sorabilirsin.</p>
    </section>
  </InfoPage>
}
