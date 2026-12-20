import express from 'express'
import cors from 'cors'
import {urunleriOku} from './depo.js'
import {KATEGORILER, sorguHatasi} from './denetim.js'

export const app = express()
app.use(cors({origin: ['https://theardata7.github.io','http://localhost:5173']}))
app.use(express.json())

app.get('/', (req,res) => {
  res.json({ad:'Velmora Beach Café API', yollar:[
    'GET /','GET /api/urunler','GET /api/urunler/istatistik','GET /api/urunler/:id'
  ]})
})

app.get('/api/urunler', async (req,res) => {
  const q = req.query
  const hata = sorguHatasi(q)
  if (hata) return res.status(400).json({hata})
  const ara = (q.ara || '').toLocaleLowerCase('tr')
  const urunler = await urunleriOku()
  const sonuc = urunler.filter(u => {
    if (q.kategori && q.kategori !== u.kategori) return false
    if (q.vejetaryen && !u.vejetaryen) return false
    if (q.stokta && !u.stokta) return false
    if (u.fiyat > Number(q.enFazlaFiyat)) return false
    return [u.ad,u.aciklama].some(s => s.toLocaleLowerCase('tr').includes(ara))
  })
  if (!q.sirala) return res.json(sonuc)
  const yon = q.sirala === 'fiyat-artan' ? 1 : -1
  res.json([...sonuc].sort((a,b) => yon * (a.fiyat - b.fiyat)))
})

// Sabit yol önce gelmeli, aksi halde istatistik sözcüğü id olarak okunur.
app.get('/api/urunler/istatistik', async (req,res) => {
  const urunler = await urunleriOku()
  const kategoriler = {}
  for (const k of KATEGORILER) kategoriler[k] = 0
  let toplam = 0
  let stoktaOlmayan = 0
  for (const u of urunler) {
    kategoriler[u.kategori]++
    toplam += u.fiyat
    if (!u.stokta) stoktaOlmayan++
  }
  const urunSayisi = urunler.length
  res.json({urunSayisi, ortalamaFiyat: urunSayisi ? Math.round(toplam/urunSayisi) : 0,
    stoktaOlmayan, kategoriler})
})

app.get('/api/urunler/:id', async (req,res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const urun = (await urunleriOku()).find(u => u.id === Number(req.params.id))
  if (!urun) return res.status(404).json({hata:'Ürün bulunamadı.'})
  res.json(urun)
})

app.use((req,res) => res.status(404).json({hata:'Adres bulunamadı.'}))
app.use((hata,req,res,next) => {
  if (hata.type === 'entity.parse.failed') return res.status(400).json({hata:'JSON biçimi geçersiz.'})
  res.status(500).json({hata:'Sunucuda bir hata oluştu.'})
})

if (import.meta.main) app.listen(process.env.PORT || 3000, () => console.log('Velmora API hazır.'))
