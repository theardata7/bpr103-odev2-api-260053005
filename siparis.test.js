import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, copyFile, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Ürün düzenleme ve masa siparişi", async (t) => {
  const dizin = await mkdtemp(join(tmpdir(), "velmora-"));
  const urunler = JSON.parse(await readFile(new URL("./urunler.json", import.meta.url), "utf8"));
  for (const ad of ["urunler.json", "siparisler.json"]) {
    await copyFile(new URL("./" + ad, import.meta.url), join(dizin, ad));
  }
  process.env.VERI_DIZINI = dizin;
  const { app } = await import("./server.js");
  const sunucu = app.listen(0);
  t.after(async () => {
    await new Promise(resolve => sunucu.close(resolve));
    await rm(dizin, { recursive: true, force: true });
  });
  const istek = (yol, method = "GET", govde) => fetch(
    "http://localhost:" + sunucu.address().port + "/api/" + yol,
    { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde) }
  );
  const yanlis = await istek("urunler", "POST", { ad: "", fiyat: "85" });
  assert.equal(yanlis.status, 400);
  assert.equal((await yanlis.json()).ayrintilar.length, 6);
  assert.equal((await istek("urunler", "POST")).status, 400);
  const ornek = { ad: "  Velmora Deneme İçeceği ", kategori: urunler[0].kategori, fiyat: 85, aciklama: "", stokta: true, vejetaryen: true };
  const ekleme = await istek("urunler", "POST", { ...ornek, id: 99999 });
  assert.equal(ekleme.status, 201);
  const urun = await ekleme.json();
  assert.equal(urun.ad, "Velmora Deneme İçeceği");
  assert.equal(urun.id, Math.max(...urunler.map(u => u.id)) + 1);
  assert.equal((await istek("urunler/" + urun.id)).status, 200);
  const yok = urunler.find(u => !u.stokta);
  const hatali = await istek("siparisler", "POST", {
    masaNo: 31, kalemler: [null, { urunId: yok.id, adet: 0 }, { urunId: urun.id, adet: 2 }, { urunId: urun.id, adet: "2" }]
  });
  assert.equal(hatali.status, 400);
  assert.equal((await hatali.json()).ayrintilar.length, 6);
  const yeni = await istek("siparisler", "POST", {
    masaNo: 12, kalemler: [{ urunId: urun.id, adet: 2, birimFiyat: 1 }],
    toplam: 1, durum: "teslim-edildi"
  });
  assert.equal(yeni.status, 201);
  const s = await yeni.json();
  const yol = "siparisler/" + s.id;
  assert.equal(s.toplam, 170);
  assert.equal(s.durum, "hazirlaniyor");
  assert.equal(s.kalemler[0].birimFiyat, 85);
  assert.equal(s.kalemler[0].ad, "Velmora Deneme İçeceği");
  assert.equal((await istek("urunler/" + urun.id, "PUT", { ...ornek, fiyat: 100 })).status, 200);
  assert.equal((await istek("urunler/" + urun.id, "DELETE")).status, 204);
  assert.equal((await (await istek(yol)).json()).toplam, 170);
  assert.equal((await istek(yol, "PUT", { durum: "teslim-edildi" })).status, 400);
  assert.equal((await istek(yol, "PUT", { durum: "hazir" })).status, 200);
  assert.equal((await istek(yol, "DELETE")).status, 400);
  assert.equal((await istek(yol, "PUT", { durum: "teslim-edildi" })).status, 200);
  assert.equal((await istek(yol, "PUT", { durum: "hazirlaniyor" })).status, 400);
  assert.equal((await (await istek("siparisler?durum=teslim-edildi")).json()).length, 1);
  assert.equal((await istek("siparisler?durum=yanlis")).status, 400);
  assert.equal((await istek("siparisler/abc")).status, 400);
  assert.equal((await istek("siparisler/99999")).status, 404);
  const stokta = urunler.find(u => u.stokta);
  const ikinci = await (await istek("siparisler", "POST", {
    masaNo: 3, kalemler: [{ urunId: stokta.id, adet: 1 }]
  })).json();
  assert.equal((await istek("siparisler/" + ikinci.id, "DELETE")).status, 204);
  assert.equal((await istek("siparisler/" + ikinci.id)).status, 404);
  assert.equal((await istek("urunler/99999", "PUT", ornek)).status, 404);
  assert.equal((await istek("urunler/0")).status, 400);
  assert.equal((await istek("olmayan-yol")).status, 404);
  const bozuk = await fetch("http://localhost:" + sunucu.address().port + "/api/urunler", {
    method: "POST", headers: {"Content-Type": "application/json"}, body: "{"
  });
  assert.equal(bozuk.status, 400);
});
