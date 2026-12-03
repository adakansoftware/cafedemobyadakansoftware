export const site = {
  name: 'Adakan Kafe',
  city: 'İstanbul',
  address: 'Kadıköy · Örnek konum',
  mapQuery: 'Kadıköy, İstanbul',
  hours: 'Her gün 08.00–23.00',
  phoneDisplay: '+90 539 941 65 21',
  phoneDigits: '905399416521',
  email: 'info@adakansoftware.com',
  instagram: 'adakansoftware',
  whatsappMessage: 'Merhaba Adakan Software, kafe web sitesi hakkında bilgi almak istiyorum.',
  tagline: 'Günün güzel bir yerinde, kahveye ve sofra başına.',
  about: 'Adakan Kafe; kahvenin, çayın ve uzun kahvaltıların gün içinde kendine yer bulduğu bir buluşma noktası. Menü, günün her saatine eşlik edecek tanıdık lezzetlerden oluşuyor.',
} as const

export const categories = ['Hepsi', 'Sıcak kahveler', 'Soğuk içecekler', 'Çaylar', 'Tatlılar', 'Kahvaltılık'] as const
export type MenuCategory = (typeof categories)[number]
