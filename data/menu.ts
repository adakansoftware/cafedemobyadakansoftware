import type { MenuCategory } from '../content/site'

export type MenuItem = { name: string; description: string; price: `${number} ₺`; category: Exclude<MenuCategory, 'Hepsi'> }

export const menu: MenuItem[] = [
  { name: 'Espresso', description: 'Kısa, yoğun ve dengeli.', price: '100 ₺', category: 'Sıcak kahveler' },
  { name: 'Americano', description: 'Espresso ve sıcak su.', price: '130 ₺', category: 'Sıcak kahveler' },
  { name: 'Flat white', description: 'İpeksi süt dokusuyla.', price: '160 ₺', category: 'Sıcak kahveler' },
  { name: 'Cappuccino', description: 'Espresso, süt ve köpük.', price: '160 ₺', category: 'Sıcak kahveler' },
  { name: 'Caffè latte', description: 'Yumuşak içimli, sütlü kahve.', price: '170 ₺', category: 'Sıcak kahveler' },
  { name: 'Mocha', description: 'Kahve ve çikolatanın buluşması.', price: '190 ₺', category: 'Sıcak kahveler' },
  { name: 'Türk kahvesi', description: 'Geleneksel usulde, özenle.', price: '110 ₺', category: 'Sıcak kahveler' },
  { name: 'Filtre kahve', description: 'Günün seçili çekirdeği.', price: '130 ₺', category: 'Sıcak kahveler' },
  { name: 'Cold brew', description: 'Soğuk demlenmiş, pürüzsüz.', price: '180 ₺', category: 'Soğuk içecekler' },
  { name: 'Iced latte', description: 'Buz üzerinde espresso ve süt.', price: '180 ₺', category: 'Soğuk içecekler' },
  { name: 'Iced Americano', description: 'Espresso, soğuk su ve buz.', price: '150 ₺', category: 'Soğuk içecekler' },
  { name: 'Limonata', description: 'Ferah ve ev yapımı.', price: '150 ₺', category: 'Soğuk içecekler' },
  { name: 'Mevsim şerbeti', description: 'Günün meyveleriyle.', price: '160 ₺', category: 'Soğuk içecekler' },
  { name: 'Demleme çay', description: 'Taze demlenmiş klasik.', price: '45 ₺', category: 'Çaylar' },
  { name: 'Adaçayı', description: 'Sakin bir mola için.', price: '100 ₺', category: 'Çaylar' },
  { name: 'Ihlamur', description: 'Yumuşak, çiçeksi bir fincan.', price: '100 ₺', category: 'Çaylar' },
  { name: 'Earl Grey', description: 'Bergamot aromalı siyah çay.', price: '100 ₺', category: 'Çaylar' },
  { name: 'San Sebastian', description: 'Dışı kızarmış, içi yumuşak.', price: '240 ₺', category: 'Tatlılar' },
  { name: 'Günün keki', description: 'Tezgahtaki günlük seçenek.', price: '180 ₺', category: 'Tatlılar' },
  { name: 'Brownie', description: 'Yoğun çikolatalı, küçük bir dilim.', price: '210 ₺', category: 'Tatlılar' },
  { name: 'Tiramisu', description: 'Kahve dokunuşlu klasik.', price: '240 ₺', category: 'Tatlılar' },
  { name: 'Serpme kahvaltı', description: 'Paylaşmalık kahvaltı sofrası.', price: '650 ₺', category: 'Kahvaltılık' },
  { name: 'Avokadolu ekmek', description: 'Ekşi mayalı ekmek üzerinde.', price: '280 ₺', category: 'Kahvaltılık' },
  { name: 'Menemen', description: 'Domates, biber ve yumurta.', price: '220 ₺', category: 'Kahvaltılık' },
  { name: 'Granola kasesi', description: 'Yoğurt ve mevsim meyveleri.', price: '240 ₺', category: 'Kahvaltılık' },
  { name: 'Tost', description: 'Kaşarlı, çıtır ekmekle.', price: '170 ₺', category: 'Kahvaltılık' },
]

export const dayFlow = [
  { time: 'Sabah', note: 'Güne sakin bir başlangıç', items: ['Filtre kahve', 'Avokadolu ekmek'], tone: 'tomato' },
  { time: 'Öğleden sonra', note: 'Kısa bir kahve arası', items: ['Iced latte', 'Günün keki'], tone: 'butter' },
  { time: 'Akşam', note: 'Sofrada biraz daha kal', items: ['Türk kahvesi', 'San Sebastian'], tone: 'green' },
] as const
