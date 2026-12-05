# Adakan Kafe

Next.js tabanlı kafe projesi. Ana sayfa `/`, kategori filtreli menü `/menu` adresindedir. Mevcut görsel dil korunur; menü Neon Postgres üzerinden yönetilir. Ayrı `/siparis`, `/rezervasyon`, `/admin` ve `/admin/giris` sayfaları müşteri taleplerini ve yönetimi sağlar. Online ödeme bağlantısı kapalıdır; işletmede tahsilat kaydı kullanılabilir.

## Çalıştırma

Node.js 24 ve pnpm 11.25.0 kullanılır.

```sh
pnpm install --frozen-lockfile
# .env.example dosyasını .env.local olarak kopyalayın.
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

## Neon kurulumu ve çalışma modları

Node.js 24 ve pnpm 11.25.0 gereklidir. `.env.example` açıklamalarını izleyin; gerçek kimlik bilgilerini yalnız `.env.local` içinde tutun.

- `CAFE_DATA_MODE=fixture`: DB gerektirmeyen örnek menü. Sipariş, rezervasyon ve yönetim yazma işlemleri kapalıdır. Giriş API yanıtı da 503 olur; fixture modunda Neon Auth çağrılmaz. `pnpm check` bu modu kullanır; unit testlerini de çalıştırır.
- `CAFE_DATA_MODE=live`: `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED` (direct), `NEON_AUTH_BASE_URL`, en az 32 karakterli `NEON_AUTH_COOKIE_SECRET`, güçlü `RATE_LIMIT_SECRET` ve `ADMIN_USER_IDS` gerekir. DB hatası örnek menüyle gizlenmez.
- `pnpm db:migrate`: sürümlü Drizzle migration dosyalarını direct bağlantı üzerinden uygular. Önce yedek/Neon branch oluşturun; üretimde şemayı `push` ile değiştirmeyin.
- `pnpm db:seed`: eksik örnek kategorileri ve ürünleri ekler; mevcut fiyatları değiştirmez. Sonraki fiyat değişiklikleri panelden yapılır.
- Şema değişikliğinde `pnpm db:generate`, SQL incelemesi, geliştirme branch'inde migration ve test sırasını izleyin. Geri alma için önceki kodu ve uyumlu DB yedeğini birlikte değerlendirin; otomatik veri silen down migration yoktur.

Bu çalışma için Adakan organizasyonunda `cafedemobyadakansoftware` (`young-sun-92433596`) projesi ve `dev-cafe-backend` branch'i kuruldu. Migration, seed ve entegrasyon testleri geliştirme branch'inde çalışır. Ana DB branch'ine uygulama şeması aktarılmadı.

### Yönetici hesabı

Yetki, e-posta adına değil Neon Auth kullanıcı kimliğinin `ADMIN_USER_IDS` listesinde bulunmasına bağlıdır. Boş liste kimseye yetki vermez. Her admin API çağrısı oturumu ve yetkiyi sunucuda kontrol eder.

`node scripts/bootstrap-admin.mjs` geçici hesabı oluşturur ve bilgileri Git dışında kalan `.env.admin.local` dosyasına yazar. Tekrar çalıştırmak mevcut hesabı değiştirmez. Test hesabı için `--viewer` seçeneği `.env.viewer.local` oluşturur, admin listesine eklemez. Geçici `.invalid` e-posta gerçek posta kutusu değildir; parola sıfırlama için kullanılamaz.

Yayına geçmeden gerçek işletme hesabını Neon Auth üzerinden oluşturun, e-posta sahipliğini doğrulayın; bu hesabın kullanıcı kimliğini `ADMIN_USER_IDS` içine koyun ve geçici kimliği kaldırın. Uygulamayı yeniden başlatın; yeni hesapla erişimi doğruladıktan sonra geçici hesapları Neon Auth üzerinden silin. Cookie secret değişimi mevcut oturumları sonlandırır. Parola, bağlantı dizesi veya cookie secret paylaşmayın.

### İş kuralları ve sınırlar

Siparişler teslim alma talebidir; otomatik kabul edilmez. Fiyatlar integer kuruş olarak DB'den hesaplanır, ürün adı ve fiyatı sipariş satırına kopyalanır. Aynı idempotency anahtarı aynı talebi tekrar oluşturmaz; farklı içerikle kullanılırsa 409 döner. Gönderimler 30 saniyede zaman aşımına uğrar. Bağlantı kesintisi, zaman aşımı veya belirsiz sunucu hatasında form ilk gönderimin içeriğini ve anahtarını korur; sonuç doğrulanana kadar alanlar kilitlenir, aynı gönderim yeniden denenebilir. Kesin istemci reddinde alanlar yeniden düzenlenebilir. Menü ve durum güncellemeleri eski sürümle gönderilirse 409 döner. Yönetici işlemleri audit kaydına yazılır.

Rezervasyonlar önce bekler. En az 1 saat, en fazla 90 gün ileri; İstanbul saatine göre 08.00–21.30 arası yarım saatlik başlangıçlar kabul edilir. Her rezervasyon 90 dakika sayılır. `RESERVATION_CAPACITY` varsayılan 40 kişidir; gerçek kapasiteyle değiştirin. Eşzamanlı onaylar transaction kilidiyle kapasiteyi aşamaz. SMS/e-posta bildirimi bağlı değildir; panel kontrolü ve müşteriyle iletişim işletmeye aittir.

Müşteri kayıtlarının herkese açık listeleme/okuma API'si yoktur. Mutasyonlarda aynı origin, JSON ve 16 KiB sınırı aranır. DB üzerinde IP başına dakikada 20, telefon başına saatte 6 yeni talep denemesi sınırı vardır. İş doğrulamasında reddedilen talepler de sayılır; kaydedilmiş aynı talebin tekrar kontrolü sınırı tüketmez. Türkiye telefonlarının ülke kodlu ve yerel yazımları ortak biçime dönüştürülür. IP ve telefon rate-limit anahtarları HMAC ile saklanır. Vercel dışında IP başlığına güvenilmez; bütün istekler ortak yerel IP kovasını kullanır. Başka bir sunucuya dağıtımda güvenilir proxy adres çözümlemesini yapılandırın. Müşteri telefonları işleme amacıyla DB'de tutulur; gerçek kullanımdan önce veri saklama/silme süresi işletme tarafından belirlenmelidir.

### Ödeme bağlantısı

`lib/cafe/payments.ts` provider sözleşmesini, `cafe.payment_attempts` işlem tablosunu tanımlar. Checkout ve webhook API'leri 503 döner; tarayıcı veya sahte webhook siparişi ödenmiş yapamaz. Paneldeki tahsilat kaydı işletmede gerçekleşmiş ödemeyi kaydeder; karttan para çekmez. Sağlayıcı bağlanırken imza doğrulama, tutar/para birimi eşleştirme, benzersiz event işleme, idempotency ve sağlayıcı test ortamı ayrıca uygulanıp test edilmelidir. Mevcut altyapı aktif online ödeme entegrasyonu değildir.

### Gerçek backend testleri

Panelde `Ödeme alındı` ve `İade yapıldı` işlemleri yalnız işletmede gerçekleşen tahsilatı veya tam iadeyi kaydeder. İade yalnız ödenmiş kayıt için kabul edilir; ödenmiş sipariş iptal edilmeden önce iade kaydı gerekir. Bu işlemler yetki, sürüm kontrolü ve audit kaydıyla korunur.

`pnpm test:backend`, `.env.local`, `.env.admin.local` ve `.env.viewer.local` gerektirir. Yalnız `NEON_BRANCH=dev-cafe-backend` ile çalışır. Yerel üretim sunucusunu 3189 portunda başlatır; gerçek Neon Auth ve DB kullanır. Test kapasitesi 2 kişidir. Testler kendi oluşturdukları iş kayıtlarını temizler; oturum/kimlik verileri ve süresi dolana kadar rate-limit kovaları kalabilir. Kimlik bilgilerinin trace içine girmemesi için trace kapalıdır. CI'nin fixture kontrolleri gerçek Neon entegrasyonunun yerine geçmez.

## Analytics ayarı

Analytics varsayılan olarak kapalıdır. Vercel projesinde Web Analytics etkinleştirildikten sonra `ENABLE_VERCEL_ANALYTICS=true` ortam değişkeniyle yeniden derleme yapılmalıdır. Yerel veya Vercel dışındaki kurulumlarda kapalı tutulur; böylece bulunmayan `/_vercel/insights/script.js` dosyasına istek gönderilmez. Örnek ayar `.env.example` içindedir; gerçek `.env` dosyaları Git'e alınmaz.

## İçerik yönetimi

- Ana sayfanın statik bölümleri Server Component olarak üretilir. Kategori seçimi ve ürün listesi `components/menu-filter.tsx` içindeki Client Component ile yönetilir; filtre değişiklikleri yalnızca bu bileşeni yeniden render eder.
- `content/site.ts`: işletme metinleri, telefon, e-posta ve Instagram hesabı.
- `data/menu.ts`: ilk kurulum için 26 örnek ürün ve test verisi. Canlı modda menü Neon üzerindeki `cafe.products` ve `cafe.categories` tablolarından gelir; yönetim panelinden düzenlenir.
- Telefon bağlantıları uluslararası biçimdedir; WhatsApp numarası yalnızca rakamlardan oluşur.
- Altbilgideki “Designed by Adakan Software” imzası, yerel SF Pro Display Credit fontunu kullanır ve `https://www.adakansoftware.com` adresini yeni sekmede açar.

## Vitrin verileri

26 ürünün fiyatları ve her gün 08.00–23.00 çalışma saatleri örnek vitrin verileridir; gerçek bir işletmenin fiyat veya saat taahhüdü değildir. İstanbul/Kadıköy, sayfada “Örnek konum” olarak belirtilir; harita bağlantısı bir kafe adresi yerine bu bölgeyi açar. Gerçek işletmeye uyarlanırken `address`, `city`, `mapQuery`, `hours` ve menü fiyatları birlikte güncellenmelidir.

Görsel kimlik korunur: renk paleti, yazı tipi, ana sayfa kompozisyonu ve fiş tasarımı değişmez. Alt sayfa gezinme kontrastı, mobil konum düzeni ve başlıklardaki çift nokta düzeltilmiştir. Mobil gezinme tüm sayfalara ve telefon bağlantısına erişim sağlar. 320, 390 ve 768 piksel genişliklerde yatay taşma; masaüstü ve mobilde gezinme kontrastı otomatik testlerle denetlenir.

Telefon, WhatsApp ve Instagram bağlantılarının doğru URL üretmesi doğrulanmıştır. Hesap sahipliği, mesaj teslimi ve telefonun yanıt vermesi doğrulanmamıştır.
