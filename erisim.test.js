import test from 'node:test'
import assert from 'node:assert/strict'
import {app} from './server.js'

test('Tarayıcı erişimi, ön kontrol ve bilinmeyen adresler', async t => {
  const sunucu = app.listen(0, '127.0.0.1')
  await new Promise(resolve => sunucu.once('listening',resolve))
  t.after(() => sunucu.close())
  const kok = 'http://127.0.0.1:' + sunucu.address().port
  for (const origin of ['http://localhost:5173','https://theardata7.github.io','https://example.com']) {
    const yanit = await fetch(kok+'/api/siparisler',{method:'OPTIONS',headers:{
      Origin:origin,'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'content-type'
    }})
    assert.equal(yanit.headers.get('access-control-allow-origin'),origin==='https://example.com'?null:origin)
  }
  const cevap = await fetch(kok+'/olmayan')
  assert.equal(cevap.status,404)
  assert.equal((await cevap.json()).hata,'Adres bulunamadı.')
})
