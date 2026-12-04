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
pnpm exec playwright install chromium firefox webkit
pnpm check
```

`pnpm check`, ESLint ve TypeScript denetimlerini ve üretim derlemesini çalıştırır; ardından geçici bir yerel sunucu üzerinde masaüstü Chromium, mobil Chromium (Pixel 7), Firefox, masaüstü WebKit ve mobil WebKit (iPhone 13) testlerini yürütür. WebKit kapsamı Safari motoruna yöneliktir; gerçek macOS/iOS Safari cihaz testi değildir. Testler kategori filtrelerini, fiyatları, iletişim bağlantılarını, konum bağlantısını, sayfa geçişlerini ve tarayıcı konsol hatalarını kontrol eder. Arama veya mesaj göndermez.

GitHub Actions, `main` gönderimlerinde ve pull request açıldığında aynı kontrolleri ve `pnpm audit` bağımlılık taramasını Linux üzerinde çalıştırır. Tarama, kayıt servisinin o anda bildiği güvenlik duyurularını kapsar; erişim hataları başarı sayılmaz.

Etkileşim testleri, Enter/Space ile kategori seçimini, odağın korunmasını, tek aktif kategori durumunu ve kategori düğmelerinin sonuç listesiyle erişilebilirlik ilişkisini denetler. JavaScript kapalıyken bütün menünün ve iletişim sayfasına gezinmenin erişilebilir kaldığı da test edilir. Ortak test fixture'ı, tüm sayfa etkileşim ve düzen testlerinde konsol hatalarını ve yakalanmamış JavaScript hatalarını başarısızlık sayar.

Sayfa yükleme ve düzen senaryoları ayrı tarayıcı bağlamlarında çalışır; ardışık tam sayfa yüklemelerinin WebKit üzerinde bekleyen prefetch isteklerini kesmesi test sonucunu etkilemez. Windows WebKit varsayılan Tab döngüsüne bağlantıları katmadığı için bağlantının odak görünümü, klavye kullanımından sonra programatik odak verilerek ölçülür; düğmelerin Tab/Enter/Space davranışı ayrıca gerçek klavye olaylarıyla doğrulanır.

## Güvenlik kontrolleri

`next.config.mjs`, sayfa ve statik dosya yanıtlarına MIME sniffing, referrer ve cihaz izinleri için güvenlik başlıkları ekler. CSP ve `X-Frame-Options`, başka origin üzerindeki sitelerin vitrini iframe içinde göstermesini engeller; aynı origin içindeki gömme korunur. Başka bir domain üzerinde iframe vitrini kullanılacaksa bu politika bilinçli olarak uyarlanmalıdır.

CSP, `frame-ancestors`, `object-src`, `base-uri` ve `form-action` ile sınırlıdır; tam bir script/XSS politikası değildir. Next.js inline hydration kodunu engellememek ve statik üretimi korumak için `script-src` kısıtlaması eklenmemiştir. HTTPS yönlendirmesi ve HSTS, canlı alan adı ve barındırma katmanında ayrıca doğrulanmalıdır.

Tarayıcı testleri tüm sayfalarda, 404 yanıtında ve örnek statik dosyada başlıkları; hassas proje dosyası URL'lerinde 404 yanıtını denetler. CI eylemleri tam commit SHA ile sabitlenir; checkout kimlik bilgisini Git yapılandırmasında saklamaz. SHA güncellemeleri upstream sürümle birlikte gözden geçirilmelidir.

## Analytics

Analytics varsayılan olarak kapalıdır. Vercel projesinde Web Analytics etkinleştirildikten sonra `ENABLE_VERCEL_ANALYTICS=true` ortam değişkeniyle yeniden derleme yapılmalıdır. Yerel veya Vercel dışındaki kurulumlarda kapalı tutulur; böylece bulunmayan `/_vercel/insights/script.js` dosyasına istek gönderilmez. Örnek ayar `.env.example` içindedir; gerçek `.env` dosyaları Git'e alınmaz.

## İçerik yönetimi

- Ana sayfanın statik bölümleri Server Component olarak üretilir. Kategori seçimi ve ürün listesi `components/menu-filter.tsx` içindeki Client Component ile yönetilir; filtre değişiklikleri yalnızca bu bileşeni yeniden render eder.
- `content/site.ts`: işletme metinleri, telefon, e-posta ve Instagram hesabı.
- `data/menu.ts`: ürünler, kategoriler ve fiyatlar.
- Telefon bağlantıları uluslararası biçimdedir; WhatsApp numarası yalnızca rakamlardan oluşur.
- Altbilgideki “Designed by Adakan Software” imzası, yerel SF Pro Display Credit fontunu kullanır ve `https://www.adakansoftware.com` adresini yeni sekmede açar.

## Vitrin verileri

26 ürünün fiyatları ve her gün 08.00–23.00 çalışma saatleri örnek vitrin verileridir; gerçek bir işletmenin fiyat veya saat taahhüdü değildir. İstanbul/Kadıköy, sayfada “Örnek konum” olarak belirtilir; harita bağlantısı bir kafe adresi yerine bu bölgeyi açar. Gerçek işletmeye uyarlanırken `address`, `city`, `mapQuery`, `hours` ve menü fiyatları birlikte güncellenmelidir.

Görsel kimlik korunur: renk paleti, yazı tipi, ana sayfa kompozisyonu ve fiş tasarımı değişmez. Alt sayfa gezinme kontrastı, mobil konum düzeni ve başlıklardaki çift nokta düzeltilmiştir. Mobil gezinme tüm sayfalara ve telefon bağlantısına erişim sağlar. 320, 390 ve 768 piksel genişliklerde yatay taşma; masaüstü ve mobilde gezinme kontrastı otomatik testlerle denetlenir.

Telefon, WhatsApp ve Instagram bağlantılarının doğru URL üretmesi doğrulanmıştır. Hesap sahipliği, mesaj teslimi ve telefonun yanıt vermesi doğrulanmamıştır.
