# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Arda Ataseven
- Öğrenci No: 260053005
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: theardata7
- GitHub Repo Linki: https://github.com/theardata7/bpr103-odev2-api-260053005, https://github.com/theardata7/bpr103-odev2-web-260053005
- Yayın Adresi (Ön Yüz): https://theardata7.github.io/bpr103-odev2-web-260053005/
- API Adresi: Yerel geliştirme için http://localhost:3000

## Velmora Beach Café • Geliştirme sürümü

Velmora menüsü 13 kategoride 168 ürün içerir. Ödev 2 fiyat tavanı nedeniyle 48 fiyat 2000 TL ile sınırlandı. Node 24.2+ ile klasörde `npm ci` ardından `npm run dev` çalıştırın.

Test için `npm test` çalıştırın. Ürün ve sipariş ekleme, güncelleme, silme ve okuma testleri vardır.

| Yöntem | Yol | Sonuç |
|---|---|---|
| GET | / | 200 |
| GET | /api/urunler | 200 veya 400 |
| GET | /api/urunler/istatistik | 200 |
| GET | /api/urunler/:id | 200, 400 veya 404 |

API adresinde konsoldan deneyin.

```js
fetch('/api/urunler?kategori=sicak-icecekler&enFazlaFiyat=500&stokta=true&vejetaryen=true&ara=espresso&sirala=fiyat-artan').then(r => r.json()).then(console.log)
```

Kod ve test geliştirmede ChatGPT kullanıldı.

## Ürün ve masa siparişi

| Yöntem | Yol | Başarılı sonuç | Hatalı sonuç |
|---|---|---|---|
| POST | /api/urunler | 201 | 400 |
| PUT | /api/urunler/:id | 200 | 400, 404 |
| DELETE | /api/urunler/:id | 204 | 400, 404 |
| GET | /api/siparisler | 200 | 400 |
| GET | /api/siparisler/:id | 200 | 400, 404 |
| POST | /api/siparisler | 201 | 400 |
| PUT | /api/siparisler/:id | 200 | 400, 404 |
| DELETE | /api/siparisler/:id | 204 | 400, 404 |

Örnek: `{"masaNo":5,"kalemler":[{"urunId":1,"adet":2}]}` gövdesini POST /api/siparisler adresine gönderin. Güncel fiyatı server hesaplar; istemcinin toplam alanını dikkate almaz. Sipariş durumu hazırlanıyor → hazır → teslim edildi sırasıyla ilerler. Yalnızca hazırlanan sipariş iptal edilebilir. `?durum=hazir` ile liste sorgulanabilir. Testler geçici veri dizininde çalışır.
