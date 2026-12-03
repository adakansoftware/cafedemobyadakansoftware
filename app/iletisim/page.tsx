import { InfoPage } from '../../components/info-page'
import type { Metadata } from 'next'
import { site } from '../../content/site'

export const metadata: Metadata = {
  title: 'İletişim | Adakan Kafe',
  description: 'Telefon, WhatsApp ve Instagram üzerinden iletişime geçin.',
}

export default function ContactPage() {
  const message = encodeURIComponent(site.whatsappMessage)
  return <InfoPage title="Ses ver." kicker="İLETİŞİM"><div className="contact-lines">
    <a href={`tel:+${site.phoneDigits}`}><span>Telefon</span><strong>{site.phoneDisplay}</strong></a>
    <a href={`https://wa.me/${site.phoneDigits}?text=${message}`} target="_blank" rel="noreferrer"><span>WhatsApp</span><strong>Mesaj gönder <span aria-hidden="true">↗</span></strong></a>
    <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noreferrer"><span>Instagram</span><strong>@{site.instagram} <span aria-hidden="true">↗</span></strong></a>
  </div></InfoPage>
}
