import {urunleriOku, siparisleriOku, siparisleriYaz} from './depo.js'
import {siparisDenetle, idGecerli, SIPARIS_DURUMLARI} from './denetim.js'

export async function siparisListele(req, res) {
  const durum = req.query.durum
  if (durum !== undefined && !SIPARIS_DURUMLARI.includes(durum))
    return res.status(400).json({hata:'Sipariş durumu geçersiz.'})
  const liste = await siparisleriOku()
  const sonuc = durum ? liste.filter(s => s.durum === durum) : [...liste]
  res.json(sonuc.sort((a,b) => b.id - a.id))
}

export async function siparisBul(req, res) {
  if (!idGecerli(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const sonuc = (await siparisleriOku()).find(s => s.id === Number(req.params.id))
  if (!sonuc) return res.status(404).json({hata:'Sipariş bulunamadı.'})
  res.json(sonuc)
}

export async function siparisEkle(req, res) {
  const govde = req.body || {}
  const menu = await urunleriOku()
  const ayrintilar = siparisDenetle(govde, menu)
  if (ayrintilar.length) return res.status(400).json({hata:'Sipariş bilgileri geçersiz.', ayrintilar})
  // Fiyat ve ad, gönderilen gövdeden değil o anki menüden alınır.
  const kalemler = govde.kalemler.map(kalem => {
    const urun = menu.find(u => u.id === kalem.urunId)
    return {urunId:urun.id, ad:urun.ad, adet:kalem.adet,
      birimFiyat:urun.fiyat, araToplam:urun.fiyat * kalem.adet}
  })
  const toplam = kalemler.reduce((tutar, k) => tutar + k.araToplam, 0)
  const liste = await siparisleriOku()
  const id = Math.max(0, ...liste.map(s => s.id)) + 1
  const siparis = {id, masaNo:govde.masaNo, kalemler, toplam,
    durum:'hazirlaniyor', olusturmaTarihi:new Date().toISOString()}
  await siparisleriYaz([...liste, siparis])
  res.status(201).json(siparis)
}

export async function siparisGuncelle(req, res) {
  if (!idGecerli(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const liste = await siparisleriOku()
  const siparis = liste.find(s => s.id === Number(req.params.id))
  if (!siparis) return res.status(404).json({hata:'Sipariş bulunamadı.'})
  const govde = req.body || {}
  const sonraki = SIPARIS_DURUMLARI[SIPARIS_DURUMLARI.indexOf(siparis.durum) + 1]
  if (!sonraki) return res.status(400).json({hata:'Teslim edilmiş bir sipariş değiştirilemez.'})
  if (govde.durum !== sonraki) return res.status(400).json({hata:'Sipariş bir sonraki duruma geçmeli.'})
  siparis.durum = sonraki
  await siparisleriYaz(liste)
  res.json(siparis)
}

export async function siparisIptal(req, res) {
  if (!idGecerli(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const liste = await siparisleriOku()
  const siparis = liste.find(s => s.id === Number(req.params.id))
  if (!siparis) return res.status(404).json({hata:'Sipariş bulunamadı.'})
  if (siparis.durum !== 'hazirlaniyor') return res.status(400).json({hata:'Hazırlanmış sipariş iptal edilemez.'})
  await siparisleriYaz(liste.filter(s => s.id !== siparis.id))
  res.status(204).end()
}
