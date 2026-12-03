# Adakan Kafe

Next.js tabanlı kafe vitrin projesi. Ana sayfa, kategori filtreli menü, hakkımızda, konum ve iletişim sayfalarını içerir. İçerik statiktir; sipariş, ödeme, rezervasyon veya yönetim paneli bulunmaz.

## Çalıştırma

Node.js 24 ve pnpm 11.25.0 kullanılır.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Doğrulama ve üretim

```sh
pnpm typecheck
pnpm build
pnpm start
```

## Tarayıcı testleri

```sh
pnpm exec playwright install chromium
pnpm check
```

`pnpm check`, TypeScript denetimini ve üretim derlemesini çalıştırır; ardından geçici bir yerel sunucu üzerinde masaüstü ve mobil Chromium testlerini yürütür. Testler kategori filtrelerini, fiyatları, iletişim bağlantılarını, konum bağlantısını ve sayfa geçişlerini kontrol eder. Arama veya mesaj göndermez.

GitHub Actions, `main` gönderimlerinde ve pull request açıldığında aynı kontrolleri Linux üzerinde çalıştırır.

## İçerik yönetimi

- `content/site.ts`: işletme metinleri, telefon, e-posta ve Instagram hesabı.
- `data/menu.ts`: ürünler, kategoriler ve fiyatlar.
- Telefon bağlantıları uluslararası biçimdedir; WhatsApp numarası yalnızca rakamlardan oluşur.
- Mevcut altbilgideki Adakan Software imzası e-posta istemcisini açar. Sunucu üzerinden e-posta gönderimi yapmaz.

## Vitrin verileri

26 ürünün fiyatları ve her gün 08.00–23.00 çalışma saatleri örnek vitrin verileridir; gerçek bir işletmenin fiyat veya saat taahhüdü değildir. İstanbul/Kadıköy, sayfada “Örnek konum” olarak belirtilir; harita bağlantısı bir kafe adresi yerine bu bölgeyi açar. Gerçek işletmeye uyarlanırken `address`, `city`, `mapQuery`, `hours` ve menü fiyatları birlikte güncellenmelidir.

Görsel kimlik korunur: renk paleti, yazı tipi, ana sayfa kompozisyonu ve fiş tasarımı değişmez. Alt sayfa gezinme kontrastı, mobil konum düzeni ve başlıklardaki çift nokta düzeltilmiştir. Mobil gezinme tüm sayfalara ve telefon bağlantısına erişim sağlar. 320, 390 ve 768 piksel genişliklerde yatay taşma; masaüstü ve mobilde gezinme kontrastı otomatik testlerle denetlenir.

Telefon, WhatsApp ve Instagram bağlantılarının doğru URL üretmesi doğrulanmıştır. Hesap sahipliği, mesaj teslimi ve telefonun yanıt vermesi doğrulanmamıştır.
