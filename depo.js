import {readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'

function dosyaYolu(dosya) {
  if (process.env.VERI_DIZINI) return join(process.env.VERI_DIZINI, dosya)
  return new URL(dosya, import.meta.url)
}

async function oku(dosya) {
  return JSON.parse(await readFile(dosyaYolu(dosya), 'utf8'))
}

function yaz(dosya, veri) {
  return writeFile(dosyaYolu(dosya), JSON.stringify(veri, null, 2) + '\n')
}

export const urunleriOku = () => oku('urunler.json')
export const urunleriYaz = veri => yaz('urunler.json', veri)
export const siparisleriOku = () => oku('siparisler.json')
export const siparisleriYaz = veri => yaz('siparisler.json', veri)
