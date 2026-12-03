export type MenuItem = { name: string; description: string; price: string; category: string }

export const menu: MenuItem[] = [
  { name: 'Espresso', description: 'Kısa, yoğun ve dengeli.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Americano', description: 'Espresso ve sıcak su.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Flat white', description: 'İpeksi süt dokusuyla.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Cappuccino', description: 'Espresso, süt ve köpük.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Caffè latte', description: 'Yumuşak içimli, sütlü kahve.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Mocha', description: 'Kahve ve çikolatanın buluşması.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Türk kahvesi', description: 'Geleneksel usulde, özenle.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Filtre kahve', description: 'Günün seçili çekirdeği.', price: '[fiyat]', category: 'Sıcak kahveler' },
  { name: 'Cold brew', description: 'Soğuk demlenmiş, pürüzsüz.', price: '[fiyat]', category: 'Soğuk içecekler' },
  { name: 'Iced latte', description: 'Buz üzerinde espresso ve süt.', price: '[fiyat]', category: 'Soğuk içecekler' },
  { name: 'Iced Americano', description: 'Espresso, soğuk su ve buz.', price: '[fiyat]', category: 'Soğuk içecekler' },
  { name: 'Limonata', description: 'Ferah ve ev yapımı.', price: '[fiyat]', category: 'Soğuk içecekler' },
  { name: 'Mevsim şerbeti', description: 'Günün meyveleriyle.', price: '[fiyat]', category: 'Soğuk içecekler' },
  { name: 'Demleme çay', description: 'Taze demlenmiş klasik.', price: '[fiyat]', category: 'Çaylar' },
  { name: 'Adaçayı', description: 'Sakin bir mola için.', price: '[fiyat]', category: 'Çaylar' },
  { name: 'Ihlamur', description: 'Yumuşak, çiçeksi bir fincan.', price: '[fiyat]', category: 'Çaylar' },
  { name: 'Earl Grey', description: 'Bergamot aromalı siyah çay.', price: '[fiyat]', category: 'Çaylar' },
  { name: 'San Sebastian', description: 'Dışı kızarmış, içi yumuşak.', price: '[fiyat]', category: 'Tatlılar' },
  { name: 'Günün keki', description: 'Tezgahtaki günlük seçenek.', price: '[fiyat]', category: 'Tatlılar' },
  { name: 'Brownie', description: 'Yoğun çikolatalı, küçük bir dilim.', price: '[fiyat]', category: 'Tatlılar' },
  { name: 'Tiramisu', description: 'Kahve dokunuşlu klasik.', price: '[fiyat]', category: 'Tatlılar' },
  { name: 'Serpme kahvaltı', description: 'Paylaşmalık kahvaltı sofrası.', price: '[fiyat]', category: 'Kahvaltılık' },
  { name: 'Avokadolu ekmek', description: 'Ekşi mayalı ekmek üzerinde.', price: '[fiyat]', category: 'Kahvaltılık' },
  { name: 'Menemen', description: 'Domates, biber ve yumurta.', price: '[fiyat]', category: 'Kahvaltılık' },
  { name: 'Granola kasesi', description: 'Yoğurt ve mevsim meyveleri.', price: '[fiyat]', category: 'Kahvaltılık' },
  { name: 'Tost', description: 'Kaşarlı, çıtır ekmekle.', price: '[fiyat]', category: 'Kahvaltılık' },
]

export const dayFlow = [
  { time: 'Sabah', note: 'Güne sakin bir başlangıç', items: ['Filtre kahve', 'Avokadolu ekmek'], tone: 'tomato' },
  { time: 'Öğleden sonra', note: 'Kısa bir kahve arası', items: ['Iced latte', 'Günün keki'], tone: 'butter' },
  { time: 'Akşam', note: 'Sofrada biraz daha kal', items: ['Türk kahvesi', 'San Sebastian'], tone: 'green' },
] as const
