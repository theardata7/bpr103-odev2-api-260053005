import {readFile, writeFile} from 'node:fs/promises'

async function oku(dosya) {
  return JSON.parse(await readFile(new URL(dosya, import.meta.url), 'utf8'))
}

function yaz(dosya, veri) {
  return writeFile(new URL(dosya, import.meta.url), JSON.stringify(veri, null, 2) + '\n')
}

export const urunleriOku = () => oku('urunler.json')
export const urunleriYaz = veri => yaz('urunler.json', veri)
export const siparisleriOku = () => oku('siparisler.json')
export const siparisleriYaz = veri => yaz('siparisler.json', veri)
