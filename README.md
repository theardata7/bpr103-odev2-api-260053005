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
- API Adresi: https://bpr103-odev2-api-260053005.onrender.com

## Velmora Beach Café • Render ve GitHub Pages

Velmora menüsü 13 kategoride 168 ürün içerir. Ödev 2 fiyat tavanı nedeniyle 48 fiyat 2000 TL ile sınırlandı. Node 24.2+ ile klasörde `npm ci` ardından `npm run dev` çalıştırın.

Test için `npm test` çalıştırın. Ürün ve sipariş ekleme, güncelleme, silme ve okuma testleri vardır.

Yerel kurulum için npm install ve npm run dev kullanılabilir. Render için render.yaml aynı dizinde npm ci ve npm start kullanır. Ücretsiz hizmetin geçici diski yeniden dağıtımda sıfırlanabilir. Yalnızca eğitim verisi kullanın. Bu örnekte yönetim için kimlik doğrulama yoktur.

|Yöntem|Yol|Sorgu veya gövde|Başarı|Hata|
|---|---|---|---|---|
|GET|/|Yol listesi|200|—|
|GET|/api/urunler|kategori, ara, stokta, vejetaryen, sirala, enFazlaFiyat|200|400|
|GET|/api/urunler/istatistik|Yok|200|500|
|GET|/api/urunler/:id|Pozitif tam sayı|200|400, 404|
|POST|/api/urunler|ad, kategori, fiyat, aciklama, stokta, vejetaryen|201|400|
|PUT|/api/urunler/:id|Ürünün altı alanı|200|400, 404|
|DELETE|/api/urunler/:id|Yok|204|400, 404|
|GET|/api/siparisler|durum (isteğe bağlı)|200|400|
|GET|/api/siparisler/:id|Yok|200|400, 404|
|POST|/api/siparisler|masaNo, kalemler (urunId ve adet)|201|400|
|PUT|/api/siparisler/:id|durum|200|400, 404|
|DELETE|/api/siparisler/:id|Yalnızca hazırlanan sipariş|204|400, 404|

Dosya işlemlerinde beklenmedik bir hata oluşursa 500 döner. Gönderilen toplam yok sayılır. Sunucu tutarı güncel menüden hesaplar.

## Tarayıcıda fetch örnekleri

API kök adresindeki konsolda, ayrı bir deneme kopyasında sırayla çalıştırın. Yazma örnekleri veriyi değiştirir. Başlangıçta 168 ürün ve boş sipariş listesi vardır. Kimlikler farklıysa değiştirin. Bağlantılar, yerel API yanıtlarını gösteren test sayfasının ekran görüntülerini açar. Kod ve testlerde ChatGPT desteği kullanıldı.

### 1. GET /

[Sonuç (200)](ekran-goruntuleri/01.png)

```js
fetch('/', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 2. GET /api/urunler?ara=espresso&stokta=true

[Sonuç (200)](ekran-goruntuleri/02.png)

```js
fetch('/api/urunler?ara=espresso&stokta=true', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 3. GET /api/urunler/istatistik

[Sonuç (200)](ekran-goruntuleri/03.png)

```js
fetch('/api/urunler/istatistik', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 4. GET /api/urunler/1

[Sonuç (200)](ekran-goruntuleri/04.png)

```js
fetch('/api/urunler/1', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 5. POST /api/urunler

[Sonuç (201)](ekran-goruntuleri/05.png)

```js
fetch('/api/urunler', {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": "{\"ad\": \"Kahve\", \"fiyat\": 85, \"aciklama\": \"Sade\", \"kategori\": \"sicak-icecekler\", \"vejetaryen\": true, \"stokta\": true}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 6. PUT /api/urunler/169

[Sonuç (200)](ekran-goruntuleri/06.png)

```js
fetch('/api/urunler/169', {"method": "PUT", "headers": {"Content-Type": "application/json"}, "body": "{\"ad\": \"Kahve\", \"fiyat\": 95, \"aciklama\": \"Sade\", \"kategori\": \"sicak-icecekler\", \"vejetaryen\": true, \"stokta\": true}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 7. DELETE /api/urunler/169

[Sonuç (204)](ekran-goruntuleri/07.png)

```js
fetch('/api/urunler/169', {"method": "DELETE"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 8. POST /api/siparisler

[Sonuç (201)](ekran-goruntuleri/08.png)

```js
fetch('/api/siparisler', {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": "{\"masaNo\": 12, \"kalemler\": [{\"urunId\": 1, \"adet\": 1}], \"toplam\": 1}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 9. GET /api/siparisler?durum=hazirlaniyor

[Sonuç (200)](ekran-goruntuleri/09.png)

```js
fetch('/api/siparisler?durum=hazirlaniyor', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 10. GET /api/siparisler/1

[Sonuç (200)](ekran-goruntuleri/10.png)

```js
fetch('/api/siparisler/1', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 11. PUT /api/siparisler/1

[Sonuç (200)](ekran-goruntuleri/11.png)

```js
fetch('/api/siparisler/1', {"method": "PUT", "headers": {"Content-Type": "application/json"}, "body": "{\"durum\": \"hazir\"}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 12. POST /api/siparisler

[Sonuç (201)](ekran-goruntuleri/12.png)

```js
fetch('/api/siparisler', {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": "{\"masaNo\": 12, \"kalemler\": [{\"urunId\": 1, \"adet\": 1}], \"toplam\": 1}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 13. DELETE /api/siparisler/2

[Sonuç (204)](ekran-goruntuleri/13.png)

```js
fetch('/api/siparisler/2', {"method": "DELETE"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 14. POST /api/urunler

[Sonuç (400)](ekran-goruntuleri/14.png)

```js
fetch('/api/urunler', {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": "{\"ad\": \"Kahve\", \"fiyat\": \"85\", \"aciklama\": \"Sade\", \"kategori\": \"sicak-icecekler\", \"vejetaryen\": true, \"stokta\": true}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 15. GET /api/urunler/9999

[Sonuç (404)](ekran-goruntuleri/15.png)

```js
fetch('/api/urunler/9999', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 16. PUT /api/siparisler/1

[Sonuç (200)](ekran-goruntuleri/16.png)

```js
fetch('/api/siparisler/1', {"method": "PUT", "headers": {"Content-Type": "application/json"}, "body": "{\"durum\": \"teslim-edildi\"}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 17. PUT /api/siparisler/1

[Sonuç (400)](ekran-goruntuleri/17.png)

```js
fetch('/api/siparisler/1', {"method": "PUT", "headers": {"Content-Type": "application/json"}, "body": "{\"durum\": \"hazirlaniyor\"}"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

### 18. GET /tanimsiz

[Sonuç (404)](ekran-goruntuleri/18.png)

```js
fetch('/tanimsiz', {"method": "GET"}).then(async r => console.log(r.status, r.status === 204 ? null : await r.json()))
```

