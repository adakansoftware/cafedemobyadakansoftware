import { InfoPage } from '../../components/info-page'
import type { Metadata } from 'next'
import { site } from '../../content/site'

export const metadata: Metadata = {
  title: 'Konum | Adakan Kafe',
  description: 'Adakan Kafe adresi, çalışma saatleri ve yol tarifi.',
}

export default function LocationPage() {
  const query = encodeURIComponent(`${site.address}, ${site.city}`)
  return <InfoPage title="Buradayız." kicker="KONUM"><div className="location-layout"><div className="location-address"><p className="eyebrow">ADAKAN KAFE · {site.city}</p><p className="address-large">{site.address}<br />{site.city}</p><div className="hours-line"><span>Çalışma saatleri</span><strong>{site.hours}</strong></div><a className="open-menu" href={`https://maps.google.com/?q=${query}`} target="_blank" rel="noreferrer">Haritada aç <span aria-hidden="true">↗</span></a></div><div className="map-block" aria-label="Harita bağlantısı"><span className="map-cross" aria-hidden="true">+</span><span className="map-caption">Yolun buraya düşsün.</span><span className="map-dot" aria-hidden="true" /></div></div></InfoPage>
}
