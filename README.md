# Olta — Türkiye Balıkçılık Yardımcısı

Türkiye amatör balıkçılığı için mobil uyumlu web uygulaması.

## Özellikler
- Haritadan nokta seçme ve GPS konumu
- Open-Meteo hava ve deniz koşulları, 24 saatlik görünüm
- Model tabanlı güvenlik uyarıları (seyir/can güvenliği garantisi değildir)
- Hedef türe göre takım/yem önerileri
- Türkiye tür rehberi ve resmî mevzuat bağlantıları
- Kayıtlı meralar ve av geçmişine göre yerel istatistik
- Fotoğraflı av günlüğü
- Av hazırlık kontrol listesi
- JSON yedekleme ve geri yükleme
- İsteğe bağlı Cloudflare Workers AI sohbeti ve fotoğraftan tür tahmini
- PWA ana ekrana ekleme ve temel çevrimdışı kabuk

## Kurulum
Detaylar için [KURULUM.txt](KURULUM.txt) dosyasına bakın.

## Mevzuat ve veri uyarısı
Tür rehberi resmî yasal limit tablosu değildir. Güncel boy, adet, dönem ve alan kısıtları için Resmî Gazete ve Tarım ve Orman Bakanlığı duyuruları esas alınmalıdır. Deniz modeli kıyı ve boğazlarda hatalı olabilir; navigasyon veya güvenlik için kullanılmaz.

## Testler
GitHub Actions; statik kontroller, Worker birim testleri, Chromium masaüstü ve iPhone 13 WebKit emülasyonunda Playwright tarayıcı testleri ve İstanbul/İzmir/Antalya koordinatlarında canlı Open-Meteo API kontrolleri çalıştırır. Fiziksel iPhone Safari/GPS ve gerçek Cloudflare AI dağıtımı bu testlerin dışındadır. Chromium'da çevrimdışı uygulama kabuğu testi yapılır; WebKit çevrimdışı yeniden yükleme testi test motorundaki iç hata nedeniyle atlanır.
