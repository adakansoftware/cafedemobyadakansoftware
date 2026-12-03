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
pnpm lint
pnpm audit
pnpm build
pnpm start
```

## Tarayıcı testleri

```sh
pnpm exec playwright install chromium
pnpm check
```

`pnpm check`, ESLint ve TypeScript denetimlerini ve üretim derlemesini çalıştırır; ardından geçici bir yerel sunucu üzerinde masaüstü ve mobil Chromium testlerini yürütür. Testler kategori filtrelerini, fiyatları, iletişim bağlantılarını, konum bağlantısını, sayfa geçişlerini ve tarayıcı konsol hatalarını kontrol eder. Arama veya mesaj göndermez.

GitHub Actions, `main` gönderimlerinde ve pull request açıldığında aynı kontrolleri ve `pnpm audit` bağımlılık taramasını Linux üzerinde çalıştırır. Tarama, kayıt servisinin o anda bildiği güvenlik duyurularını kapsar; erişim hataları başarı sayılmaz.

## Analytics

Analytics varsayılan olarak kapalıdır. Vercel projesinde Web Analytics etkinleştirildikten sonra `ENABLE_VERCEL_ANALYTICS=true` ortam değişkeniyle yeniden derleme yapılmalıdır. Yerel veya Vercel dışındaki kurulumlarda kapalı tutulur; böylece bulunmayan `/_vercel/insights/script.js` dosyasına istek gönderilmez. Örnek ayar `.env.example` içindedir; gerçek `.env` dosyaları Git'e alınmaz.

## İçerik yönetimi

- `content/site.ts`: işletme metinleri, telefon, e-posta ve Instagram hesabı.
- `data/menu.ts`: ürünler, kategoriler ve fiyatlar.
- Telefon bağlantıları uluslararası biçimdedir; WhatsApp numarası yalnızca rakamlardan oluşur.
- Altbilgideki “Designed by Adakan Software” imzası, yerel SF Pro Display Credit fontunu kullanır ve `https://www.adakansoftware.com` adresini yeni sekmede açar.

## Vitrin verileri

26 ürünün fiyatları ve her gün 08.00–23.00 çalışma saatleri örnek vitrin verileridir; gerçek bir işletmenin fiyat veya saat taahhüdü değildir. İstanbul/Kadıköy, sayfada “Örnek konum” olarak belirtilir; harita bağlantısı bir kafe adresi yerine bu bölgeyi açar. Gerçek işletmeye uyarlanırken `address`, `city`, `mapQuery`, `hours` ve menü fiyatları birlikte güncellenmelidir.

Görsel kimlik korunur: renk paleti, yazı tipi, ana sayfa kompozisyonu ve fiş tasarımı değişmez. Alt sayfa gezinme kontrastı, mobil konum düzeni ve başlıklardaki çift nokta düzeltilmiştir. Mobil gezinme tüm sayfalara ve telefon bağlantısına erişim sağlar. 320, 390 ve 768 piksel genişliklerde yatay taşma; masaüstü ve mobilde gezinme kontrastı otomatik testlerle denetlenir.

Telefon, WhatsApp ve Instagram bağlantılarının doğru URL üretmesi doğrulanmıştır. Hesap sahipliği, mesaj teslimi ve telefonun yanıt vermesi doğrulanmamıştır.
