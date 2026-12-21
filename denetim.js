export const KATEGORILER = [
  "sicak-icecekler",
  "soguk-icecekler",
  "kahvaltilar",
  "burger-sandvicler",
  "pizza-makarnalar",
  "salata-atistirmaliklar",
  "tatlilar",
  "biralar",
  "saraplar",
  "kokteyller",
  "viskiler",
  "rakilar",
  "diger-alkoller"
]

export function sorguHatasi(q) {
  if (Object.values(q).some(x => typeof x !== 'string')) return 'Her ölçütü bir kez gönderin.'
  if ('kategori' in q && !KATEGORILER.includes(q.kategori)) return 'Geçersiz kategori.'
  for (const alan of ['vejetaryen','stokta']) {
    if (alan in q && q[alan] !== 'true') return alan + ' için yalnızca true kabul edilir.'
  }
  if ('enFazlaFiyat' in q && (!q.enFazlaFiyat.trim() || !Number.isFinite(Number(q.enFazlaFiyat)))) {
    return 'Fiyat sınırı sayı olmalı.'
  }
  if ('sirala' in q && !['fiyat-artan','fiyat-azalan'].includes(q.sirala)) return 'Geçersiz sıralama.'
}

export const SIPARIS_DURUMLARI = ['hazirlaniyor', 'hazir', 'teslim-edildi']

export function tamSayiAralik(deger, alt, ust) {
  return Number.isInteger(deger) && deger >= alt && deger <= ust
}

export function urunDenetle(govde = {}) {
  const urun = govde || {}
  const hatalar = []
  if (typeof urun.ad !== 'string' || !tamSayiAralik(urun.ad.trim().length, 2, 40))
    hatalar.push('Ad 2-40 karakter arasında olmalı.')
  if (!KATEGORILER.includes(urun.kategori)) hatalar.push('Menüden bir kategori seçin.')
  if (!tamSayiAralik(urun.fiyat, 1, 2000)) hatalar.push('Fiyat 1 ile 2000 arasında bir tam sayı olmalı.')
  if (typeof urun.aciklama !== 'string' || urun.aciklama.length > 200)
    hatalar.push('Açıklama metin olmalı, 200 karakterden uzun olmamalı.')
  for (const [alan, etiket] of [['vejetaryen', 'Vejetaryen'], ['stokta', 'Stok']]) {
    if (typeof urun[alan] !== 'boolean') hatalar.push(etiket + ' bilgisi mantıksal değer olmalı.')
  }
  return hatalar
}

export function siparisDenetle(govde = {}, menu) {
  const bilgi = govde || {}
  const hatalar = []
  if (!tamSayiAralik(bilgi.masaNo, 1, 30)) hatalar.push('Masa numarası 1 ile 30 arasında bir tam sayı olmalı.')
  if (!Array.isArray(bilgi.kalemler) || bilgi.kalemler.length === 0) {
    hatalar.push('Siparişte en az bir ürün seçilmeli.')
    return hatalar
  }
  const urunNumaralari = []
  bilgi.kalemler.forEach((kalem, i) => {
    const sira = (i + 1) + '. kalem: '
    if (!kalem || typeof kalem !== 'object' || Array.isArray(kalem)) {
      hatalar.push(sira + 'Kalem bir nesne olmalı.')
      return
    }
    const urun = menu.find(u => u.id === kalem.urunId)
    if (!urun) hatalar.push(sira + 'Ürün mevcut değil.')
    else if (!urun.stokta) hatalar.push(sira + 'Ürün şu an stokta değil.')
    if (urunNumaralari.includes(kalem.urunId)) hatalar.push(sira + 'Bu ürün zaten sipariş listesinde var.')
    urunNumaralari.push(kalem.urunId)
    if (!tamSayiAralik(kalem.adet, 1, 10)) hatalar.push(sira + 'Adet 1-10 arasında bir tam sayı olmalı.')
  })
  return hatalar
}

export function idGecerli(id) {
  return /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0
}
