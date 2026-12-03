# Adakan Kafe

Next.js tabanlı kafe vitrin projesi. Ana sayfa, kategori filtreli menü, hakkımızda, konum ve iletişim sayfalarını içerir. İçerik statiktir; sipariş, ödeme, rezervasyon veya yönetim paneli bulunmaz.

## Çalıştırma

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

## İçerik yönetimi

- `content/site.ts`: işletme metinleri, telefon, e-posta ve Instagram hesabı.
- `data/menu.ts`: ürünler, kategoriler ve fiyatlar.
- Telefon bağlantıları uluslararası biçimdedir; WhatsApp numarası yalnızca rakamlardan oluşur.
- Mevcut altbilgideki Adakan Software imzası e-posta istemcisini açar. Sunucu üzerinden e-posta gönderimi yapmaz.

## Tamamlanması gereken bilgiler

Şehir, adres, çalışma saatleri ve ürün fiyatları henüz verilmedi. İlgili yer tutucular korunmuştur; harita bağlantısının gerçek işletmeyi açması için adres ve şehir doldurulmalıdır.

UI değişikliği kapsam dışıdır. Alt sayfalardaki gezinme renk kalıtımı, mobil gezinme eksikleri ve başlıklardaki çift nokta mevcut tasarımda korunmuştur.

Telefon, WhatsApp ve Instagram bağlantılarının doğru URL üretmesi doğrulanmıştır. Hesap sahipliği, mesaj teslimi ve telefonun yanıt vermesi doğrulanmamıştır.
