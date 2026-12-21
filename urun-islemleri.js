import {urunleriOku, urunleriYaz} from './depo.js'
import {urunDenetle, idGecerli} from './denetim.js'

function urunBilgisi(id, g) {
  return {id, ad:g.ad.trim(), kategori:g.kategori, fiyat:g.fiyat,
    aciklama:g.aciklama, vejetaryen:g.vejetaryen, stokta:g.stokta}
}

export async function urunEkle(req, res) {
  const govde = req.body || {}
  const ayrintilar = urunDenetle(govde)
  if (ayrintilar.length) return res.status(400).json({hata:'Ürün bilgileri geçersiz.', ayrintilar})
  const liste = await urunleriOku()
  const id = liste.reduce((enBuyuk, u) => Math.max(enBuyuk, u.id), 0) + 1
  const urun = urunBilgisi(id, govde)
  liste.push(urun)
  await urunleriYaz(liste)
  res.status(201).json(urun)
}

export async function urunGuncelle(req, res) {
  if (!idGecerli(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const liste = await urunleriOku()
  const indeks = liste.findIndex(u => u.id === Number(req.params.id))
  if (indeks < 0) return res.status(404).json({hata:'Ürün bulunamadı.'})
  const govde = req.body || {}
  const ayrintilar = urunDenetle(govde)
  if (ayrintilar.length) return res.status(400).json({hata:'Ürün bilgileri geçersiz.', ayrintilar})
  const urun = urunBilgisi(liste[indeks].id, govde)
  liste[indeks] = urun
  await urunleriYaz(liste)
  res.json(urun)
}

export async function urunSil(req, res) {
  if (!idGecerli(req.params.id)) return res.status(400).json({hata:'Numara tam sayı olmalı.'})
  const liste = await urunleriOku()
  const yeniListe = liste.filter(u => u.id !== Number(req.params.id))
  if (liste.length === yeniListe.length) return res.status(404).json({hata:'Ürün bulunamadı.'})
  await urunleriYaz(yeniListe)
  res.status(204).end()
}
