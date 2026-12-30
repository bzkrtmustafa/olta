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
GitHub Actions JavaScript sözdizimi ve statik smoke testleri çalıştırır. Gerçek iPhone Safari, GPS izinleri, canlı API, AI ve çevrimdışı tarayıcı davranışı ayrıca cihaz üzerinde doğrulanmalıdır.
