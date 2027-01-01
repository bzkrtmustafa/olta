# YOLTA — Akıllı Balıkçılık Asistanı

YOLTA, balıkçılık planlamasını mobil öncelikli bir web uygulamasında birleştirir.

## Özellikler
- GPS ve haritadan konum seçimi; kişisel mera kaydı
- Open-Meteo üzerinden hava ve deniz tahminleri
- Gemini destekli Türkçe balıkçılık asistanı (sunucu tarafı API)
- Harita verileriyle su alanı sınıflandırma
- Balık türü rehberi ve av günlüğü
- Fotoğraflı av kayıtları ve JSON yedek dışa aktarma
- PWA ve sınırlı çevrimdışı uygulama kabuğu

## Geliştirme ve test
- `npm install`
- `npm test` — Playwright tarayıcı testleri
- `npm run test:live` — dış hava/deniz sağlayıcılarına canlı bağlantı testi

## Dağıtım ve yapılandırma
Vercel sunucu fonksiyonları `api/` altında bulunur. `GEMINI_API_KEY` sunucu tarafında gizli ortam değişkeni olarak tanımlanmalıdır. İsteğe bağlı `GEMINI_MODEL` model seçimini, `APP_ORIGIN` ise izin verilen PWA kökenini belirler. Tarayıcı istemcisi AI isteklerini `https://olta-yolta.vercel.app` API kökenine gönderir.

API uçlarında köken denetimi ve sunucu örneği başına istek sınırı vardır. Bu bellek içi sınır, çoklu sunucu örnekleri arasında küresel kota garantisi sağlamaz; üretim ölçeğinde paylaşımlı Redis/Upstash tabanlı sınırlama önerilir.

Kişisel av kayıtları ve fotoğraflar varsayılan olarak cihaz tarayıcısının yerel depolamasında tutulur. JSON yedek dosyanı güvenli bir yerde sakla. Hava/deniz tahminleri güvenlik garantisi değildir; denize çıkmadan önce resmî meteoroloji, sahil güvenlik ve liman uyarılarını kontrol et. Balıkçılık mevzuatı için yürürlükteki resmî tebliği esas al.

Dış servisler: Google Gemini API, Open-Meteo, OpenStreetMap/Nominatim/Overpass, Leaflet ve harita döşemesi sağlayıcısı.