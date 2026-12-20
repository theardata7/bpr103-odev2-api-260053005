import test from 'node:test'
import assert from 'node:assert/strict'
import {app} from './server.js'

test('Menü okuma, filtreler ve hata durumları', async t => {
  const sunucu = app.listen(0)
  t.after(() => sunucu.close())
  const adres = 'http://localhost:' + sunucu.address().port + '/api/urunler'
  const getir = yol => fetch(adres + yol)
  const veri = async yol => (await getir(yol)).json()
  const liste = await veri('')
  const ozet = await veri('/istatistik')
  assert.equal(ozet.urunSayisi, liste.length)
  assert.ok(liste.length >= 168 && ozet.stoktaOlmayan >= 2)
  assert.ok(Object.values(ozet.kategoriler).every(n => n >= 3))
  assert.equal((await veri('/1')).ad, liste[0].ad)
  const sonuc = await veri('?kategori=tatlilar&ara=ÇİKOLATA&vejetaryen=true&stokta=true&enFazlaFiyat=600&sirala=fiyat-artan')
  assert.deepEqual(sonuc.map(u => u.id), [75,73,77])
  for (const yol of ['?kategori=', '?stokta=false','?vejetaryen=0','?sirala=ad','?enFazlaFiyat=','/abc']) {
    assert.equal((await getir(yol)).status,400)
  }
  assert.equal((await getir('/99999')).status,404)
  const cevap = await fetch(adres, {headers:{Origin:'https://example.com'}})
  assert.equal(cevap.headers.get('access-control-allow-origin'),null)
})
