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
