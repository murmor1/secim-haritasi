#!/usr/bin/env node
/*
 * secim-dagitim.js sınamaları.   node araclar/dagitim-test.js
 *
 * Resmî örnekler: YSK'nin 23.03.2023 tarihli 2023/224 sayılı Kararı eki 136 sayılı Genelge
 *   https://www.ysk.gov.tr/doc/karar/dosya/82583/2023-224.pdf
 * Genelgenin ortak oy (Örnek 1 ve 2) ve yurt dışı oyu (m.10) örnekleri modülün kapsamında değildir.
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
require('../secim-dagitim.js');
const { esik, dhondt, cevre } = globalThis.SecimDagitim;

const sinama = (ad, islev) => { islev(); console.log('tamam  ' + ad); };
const toplam = (d) => Object.values(d).reduce((a, b) => a + b, 0);

// ---- Resmî örnekler ----
sinama('Genelge 136 Örnek 4: 5 sandalye; A 3, D 2', () => {
  const s = dhondt([
    { kod: 'A', oy: 220000 }, { kod: 'B', oy: 60000 }, { kod: 'C', oy: 20000 }, { kod: 'D', oy: 140000 },
    { kod: 'a', oy: 22500, bagimsiz: true }, { kod: 'b', oy: 5500, bagimsiz: true }
  ], 5);
  assert.deepStrictEqual(s.sandalye, { A: 3, B: 0, C: 0, D: 2, a: 0, b: 0 });
  assert.deepStrictEqual(s.kazananlar.map((k) => [k.kod, Math.floor(k.oy / k.bolen)]),
    [['A', 220000], ['D', 140000], ['A', 110000], ['A', 73333], ['D', 70000]]);
  assert.strictEqual(s.esitlik, null);
});
sinama('Genelge 136 Örnek 5: iki bağımsız ve A, B, C birer sandalye', () => {
  const s = dhondt([
    { kod: 'a', oy: 90500, bagimsiz: true }, { kod: 'b', oy: 80000, bagimsiz: true },
    { kod: 'A', oy: 56000 }, { kod: 'B', oy: 40000 }, { kod: 'C', oy: 30000 }, { kod: 'D', oy: 12000 }
  ], 5);
  assert.deepStrictEqual(s.sandalye, { a: 1, b: 1, A: 1, B: 1, C: 1, D: 0 });
});
sinama('Genelge 136 Örnek 3: A, L, S ve İttifak-1 eşiği geçer, İttifak-2 geçemez', () => {
  // Kaynak notumuzda yalnızca yüzdeler var: oylar 41.000.000 × yüzde ile, ittifak içi paylar eşit bölünerek kuruldu
  const G = 41000000, oy = (y) => Math.round(G * y / 100);
  const oylar = { A: oy(39.03), L: oy(13.41), S: oy(7.01), D: oy(18.17 / 3), E: oy(18.17 / 3), F: oy(18.17 / 3), H: oy(2.55 / 2), I: oy(2.55 / 2) };
  const s = esik(oylar, G, [{ kod: 'I1', partiler: ['D', 'E', 'F'] }, { kod: 'I2', partiler: ['H', 'I'] }], 7);
  assert.deepStrictEqual(s.gecenler, ['A', 'L', 'S', 'D', 'E', 'F']);
});

// ---- Eşik ----
sinama('Eşik: tam %7 geçmez, bir oy fazlası geçer', () => {
  assert.deepStrictEqual(esik({ A: 930, B: 70 }, 1000, [], 7).gecenler, ['A']);
  assert.deepStrictEqual(esik({ A: 929, B: 71 }, 1000, [], 7).gecenler, ['A', 'B']);
  assert.strictEqual(esik({ A: 9299999, B: 700001 }, 10000000, [], 7).partiler.B.gecti, true);
  assert.strictEqual(esik({ A: 9300000, B: 700000 }, 10000000, [], 7).partiler.B.gecti, false);
});
sinama('Eşik: ittifakta toplam oya bakılır', () => {
  const i = [{ kod: 'I', partiler: ['B', 'C'] }];
  assert.deepStrictEqual(esik({ A: 929, B: 41, C: 30 }, 1000, i, 7).gecenler, ['A', 'B', 'C']);
  assert.deepStrictEqual(esik({ A: 930, B: 40, C: 30 }, 1000, i, 7).gecenler, ['A']);
  assert.deepStrictEqual(esik({ A: 929, B: 41, C: 30 }, 1000, [], 7).gecenler, ['A']);
});
sinama('Eşik: kimse geçemezse bütün partiler hesaba katılır', () => {
  const s = esik({ A: 5, B: 6 }, 100, [], 7);
  assert.ok(s.hicbiri);
  assert.deepStrictEqual(s.gecenler, ['A', 'B']);
});

// ---- Eşitlik ----
sinama('Eşitlik: son sandalyede çok oylu, o da eşitse listede önce gelen; yalnızca o zaman bildirilir', () => {
  let s = dhondt([{ kod: 'A', oy: 100 }, { kod: 'B', oy: 200 }], 2);      // 200, sonra 100/1 = 200/2
  assert.deepStrictEqual([s.sandalye, s.esitlik], [{ A: 0, B: 2 }, ['B', 'A']]);
  s = dhondt([{ kod: 'A', oy: 100 }, { kod: 'B', oy: 100 }], 1);
  assert.deepStrictEqual([s.sandalye, s.esitlik], [{ A: 1, B: 0 }, ['A', 'B']]);
  s = dhondt([{ kod: 'A', oy: 100 }, { kod: 'B', oy: 100 }], 2);          // ikisi de alır: kural gerekmez
  assert.deepStrictEqual([s.sandalye, s.esitlik], [{ A: 1, B: 1 }, null]);
});

// ---- 2018–2022 kuralı ----
sinama('İttifak bloğu: önce ittifaka, sonra partilerine', () => {
  const oylar = { A: 100, B: 60, C: 55 }, blok = [{ kod: 'I', partiler: ['B', 'C'] }], e = esik(oylar, 215, blok, 10);
  assert.deepStrictEqual(cevre(oylar, 3, e, []).sandalye, { A: 1, B: 1, C: 1 });
  assert.deepStrictEqual(cevre(oylar, 1, e, []).sandalye, { A: 1, B: 0, C: 0 });
  assert.deepStrictEqual(cevre(oylar, 1, e, blok).sandalye, { A: 0, B: 1, C: 0 });
});

// ---- Rastgele çevrelerde değişmeyen özellikler ----
let durum = 1;
function rastgele(n) {                     // tohumlu: her çalıştırmada aynı
  durum = Math.imul(durum ^ (durum >>> 15), 1 | durum) + 0x6D2B79F5 | 0;
  return ((durum ^ (durum >>> 13)) >>> 0) % n;
}
sinama('5000 rastgele çevre: toplam, eşik altı ve oy artışı', () => {
  const I = [{ kod: 'I', partiler: ['A', 'D'] }];
  for (let t = 0; t < 5000; t++) {
    const enCok = t % 2 ? 40 : 1000000, oylar = {}, adet = 1 + rastgele(36), bloklar = t % 3 ? [] : I;
    ['A', 'B', 'C', 'D', 'E'].forEach((p) => { oylar[p] = 1 + rastgele(enCok); });
    const e = esik(oylar, toplam(oylar), I, 7), s = cevre(oylar, adet, e, bloklar);
    assert.strictEqual(toplam(s.sandalye), adet);
    Object.keys(oylar).forEach((p) => {
      if (!e.partiler[p].gecti) assert.strictEqual(s.sandalye[p], 0);
      // Eşiği geçenler aynı kalırken oyu artan partinin sandalyesi azalmaz
      const cok = Object.assign({}, oylar, { [p]: oylar[p] + 1 + rastgele(enCok) });
      assert.ok(cevre(cok, adet, e, bloklar).sandalye[p] >= s.sandalye[p]);
    });
  }
});

// ---- Örnek veri: iki düzen, üç senaryo ----
sinama('Örnek veri: her çevre kendi milletvekili sayısını, ülke 600 sandalyeyi dağıtır', () => {
  const ortam = {};
  ortam.window = ortam;
  vm.createContext(ortam);
  ['veri/secim-cevreleri-2023.js', 'veri/secim-cevreleri-2026.js', 'ornek-veri/ornek-dagilim.js'].forEach((d) =>
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', d), 'utf8'), ortam));
  const veri = ortam.SecimVerileri.dagilim, ilce = Object.entries(veri.sonuclar.ilce);
  const topla = (liste) => {
    const t = {};
    liste.forEach(([, s]) => Object.keys(s.oylar).forEach((p) => { t[p] = (t[p] || 0) + s.oylar[p]; }));
    return t;
  };
  const ulke = topla(ilce);
  ['2023', '2026'].forEach((duzen) => [[[], 7, []], [veri.ittifaklar, 7, []], [veri.ittifaklar, 10, veri.ittifaklar]].forEach(([i, y, bloklar], no) => {
    const e = esik(ulke, toplam(ulke), i, y), genel = {};
    ortam.TurkiyeHaritasiVeri['secim-cevreleri-' + duzen].items.forEach((c) => {
      const uye = Array.isArray(c.members) ? new Set(c.members) : null;
      const s = cevre(topla(ilce.filter(([k]) => (uye ? uye.has(k) : k.split('-')[0] === c.members))), c.milletvekili, e, bloklar);
      assert.strictEqual(toplam(s.sandalye), c.milletvekili, c.name);
      Object.keys(s.sandalye).forEach((p) => { genel[p] = (genel[p] || 0) + s.sandalye[p]; });
    });
    assert.strictEqual(toplam(genel), 600);
    console.log('       ' + duzen + ', senaryo ' + (no + 1) + ': ' + JSON.stringify(genel));
  }));
});
