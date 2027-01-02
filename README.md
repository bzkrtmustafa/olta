# YOLTA 2.0 — Akıllı Balıkçılık Asistanı

YOLTA, balıkçılık planlamasını mobil öncelikli bir web uygulamasında birleştirir.

## Mevcut özellikler
- GPS ve haritadan konum seçimi; kişisel mera kaydı
- Open-Meteo üzerinden hava ve deniz tahminleri
- Gemini destekli Türkçe balıkçılık asistanı
- Harita tabanlı su alanı sınıflandırma
- Balık türü rehberi ve av günlüğü
- Fotoğraflı av kayıtları ve JSON yedekleme
- Takım çantası: ekipman envanteri ve adet takibi
- Av planlayıcı: tarih, hedef tür, mera ve yöntem
- Balıkçılık akademisi: düğümler, teknikler ve sorumlu avcılık
- Kişisel av istatistikleri ve başarı rozetleri
- Gemini görsel modeliyle fotoğraftan balık türü ön tanısı
- PWA ve sınırlı çevrimdışı uygulama kabuğu

## Geliştirme ve test
- `npm install`
- `npm test` — Playwright tarayıcı testleri
- `npm run test:live` — dış hava/deniz sağlayıcılarına canlı bağlantı testi
- `npm run test:api` — API koruma testleri

## Dağıtım ve yapılandırma
Vercel sunucu fonksiyonları `api/` altında bulunur. `GEMINI_API_KEY` sunucu tarafında gizli ortam değişkeni olarak tanımlanmalıdır. `GEMINI_MODEL` model seçimini, `APP_ORIGIN` ise izin verilen PWA kökenini belirler. Tarayıcı istemcisi AI isteklerini `https://olta-omega.vercel.app` API kökenine gönderir.

API uçlarında köken denetimi ve sunucu örneği başına istek sınırı vardır. Bu bellek içi sınır, çoklu sunucu örnekleri arasında küresel kota garantisi sağlamaz; üretim ölçeğinde paylaşımlı Redis/Upstash tabanlı sınırlama önerilir.

## Veri ve güvenlik notları
Kişisel avlar, ekipman, planlar ve meralar varsayılan olarak cihazın yerel depolamasında tutulur. YOLTA 2.0 JSON yedeğini düzenli indirip güvenli yerde sakla. Fotoğraftan tür tanıma bir ön değerlendirmedir; türün kesin teşhisi, yasal boyu veya avlanma iznini belirlemez.

Topluluk akışı, hesaplar arası senkronizasyon, ortak avlak veritabanı ve kullanıcılar arası etkileşim için henüz kimlik doğrulama ve paylaşımlı veritabanı servisi bağlanmamıştır; arayüzde bu özellikler çalışıyor gibi gösterilmez.

Hava/deniz tahminleri güvenlik garantisi değildir. Denize çıkmadan önce resmî meteoroloji, Sahil Güvenlik ve liman uyarılarını kontrol et. Balıkçılık mevzuatı için yürürlükteki resmî tebliği esas al.

Dış servisler: Google Gemini API, Open-Meteo, OpenStreetMap/Nominatim/Overpass, Leaflet ve harita döşemesi sağlayıcısı.
