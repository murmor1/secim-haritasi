#!/usr/bin/env node
/*
 * veri/secim-cevreleri-*.js -> veri/kutu-yerlesim.js
 * Eşit alanlı kutu haritasının yerleşimi: her milletvekili bir kare, toplam 600 kare.
 *
 *   node araclar/kutu-yerlesim.js
 *
 * 1. Çevrelerin sınırları, alanları milletvekili sayısına yaklaşacak biçimde esnetilir
 *    (Dougenik, Chrisman ve Niemeyer'in 1985'te yayımladığı kuvvet yöntemi). Hedef alan, gerçek alan ile milletvekili
 *    payının ortasıdır: Türkiye'nin biçimi tanınır kalır.
 * 2. Esnetilmiş ülke biçimi 600 karelik ızgaraya çevrilir.
 * 3. Kareler çevrelere, merkezlere uzaklıkların kareleri toplamı en az olacak biçimde paylaştırılır (Macar yöntemi).
 * 4. Kare değiş tokuşlarıyla bitişiklik, gerçek komşuluklar ve düzgün biçim iyileştirilir (benzetimli tavlama).
 *
 * Rastgele sayılar sabit tohumludur: aynı veriden hep aynı dosya çıkar. Ölçülen nitelik ekrana yazılır.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { halkalar, alan } = require('./grup-uret.js');

const kok = path.join(__dirname, '..');
const DUZENLER = ['2023', '2026'];
const TOHUM = 4;
const ESNETME = 0.5;                       // hedef alanda milletvekili payının ağırlığı; 1: bütünüyle milletvekili sayısı
const ESNETME_TURU = 40;
const DENEME = 8000000;                    // tavlamadaki değiş tokuş denemesi
const CEZA = { kopuk: 60, eksikKomsu: 7, yanlisKomsu: 2, kenar: 0.35, uzaklik: 0.35, disari: 8, bosluk: 16 };

let durum;
function rastgele() {                      // mulberry32
  durum = (durum + 0x6D2B79F5) | 0;
  let t = Math.imul(durum ^ (durum >>> 15), 1 | durum);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const secilen = (n) => Math.floor(rastgele() * n);

// ---- Geometri: çevreler ortak sınırda aynı noktaları kullanır ----
function cevreleriOku(duzen) {
  const ortam = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(kok, 'veri/secim-cevreleri-' + duzen + '.js'), 'utf8'), ortam);
  const items = ortam.window.TurkiyeHaritasiVeri['secim-cevreleri-' + duzen].items;
  const noktalar = [], sira = new Map(), kenarlar = new Map();
  const cevreler = items.map((c, no) => {
    const parcalar = halkalar(c.d).filter((h) => Math.abs(alan(h)) > 40000)   // küçük adalar biçime katılmaz
      .map((h) => h.map((p) => {
        const a = p.join();
        if (!sira.has(a)) { sira.set(a, noktalar.length); noktalar.push([p[0] / 10, p[1] / 10]); }
        return sira.get(a);
      }));
    parcalar.forEach((h) => h.forEach((a, i) => {
      const b = h[(i + 1) % h.length];
      if (a === b) return;
      const k = Math.min(a, b) + ',' + Math.max(a, b);
      if (!kenarlar.has(k)) kenarlar.set(k, []);
      kenarlar.get(k).push(no);
    }));
    return { kod: c.code, mv: c.milletvekili, etiket: c.label, halkalar: parcalar };
  });
  // Komşu: en az bir ortak sınır kenarı olan iki çevre
  const komsular = new Set();
  kenarlar.forEach(([a, b]) => { if (b != null && a !== b) komsular.add(Math.min(a, b) + ',' + Math.max(a, b)); });
  return { cevreler, noktalar, komsular };
}

function merkez(hs) {
  let a = 0, x = 0, y = 0;
  hs.forEach((h) => h.forEach(([x1, y1], i) => {
    const [x2, y2] = h[(i + 1) % h.length], c = x1 * y2 - x2 * y1;
    a += c; x += (x1 + x2) * c; y += (y1 + y2) * c;
  }));
  return { alan: Math.abs(a / 2), x: x / (3 * a), y: y / (3 * a) };
}

function icinde(hs, x, y) {
  let ic = false;
  for (const h of hs) {
    for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
      const [x1, y1] = h[i], [x2, y2] = h[j];
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) ic = !ic;
    }
  }
  return ic;
}

// ---- 1. Esnetme ----
function esnet({ cevreler, noktalar }) {
  const p = noktalar.map((n) => n.slice()), topMv = cevreler.reduce((t, c) => t + c.mv, 0);
  const olc = () => cevreler.map((c) => merkez(c.halkalar.map((h) => h.map((i) => p[i]))));
  const ilk = olc(), ilkToplam = ilk.reduce((t, m) => t + m.alan, 0);
  const pay = cevreler.map((c, i) => ESNETME * c.mv / topMv + (1 - ESNETME) * ilk[i].alan / ilkToplam);
  for (let tur = 0; tur < ESNETME_TURU; tur++) {
    const m = olc(), toplam = m.reduce((t, k) => t + k.alan, 0);
    let hata = 0;
    const kuvvet = m.map((k, i) => {
      const hedef = pay[i] * toplam;
      hata += Math.max(k.alan, hedef) / Math.min(k.alan, hedef) / m.length;
      return { x: k.x, y: k.y, r: Math.sqrt(k.alan / Math.PI), guc: Math.sqrt(hedef / Math.PI) - Math.sqrt(k.alan / Math.PI) };
    });
    p.forEach((n) => {
      let dx = 0, dy = 0;
      kuvvet.forEach((k) => {
        const ux = n[0] - k.x, uy = n[1] - k.y, u = Math.sqrt(ux * ux + uy * uy) || 1e-6, o = u / k.r;
        const f = o > 1 ? k.guc / o : k.guc * o * o * (4 - 3 * o);
        dx += f * ux / u; dy += f * uy / u;
      });
      n[0] += dx / (1 + hata); n[1] += dy / (1 + hata);
    });
  }
  return cevreler.map((c) => c.halkalar.map((h) => h.map((i) => p[i])));
}

// ---- 2. Izgara: karelerin ülke içinde kalan payı, 600 karenin seçimi ----
function izgara(bicimler, adet) {
  const kutular = bicimler.map((hs) => {
    const n = hs.flat(), xs = n.map((a) => a[0]), ys = n.map((a) => a[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const [x0, x1, y0, y1] = [0, 1, 2, 3].map((i) => (i % 2 ? Math.max : Math.min)(...kutular.map((k) => k[i])));
  const dolu = (x, y) => bicimler.some((hs, i) => {
    const k = kutular[i];
    return x >= k[0] && x <= k[1] && y >= k[2] && y <= k[3] && icinde(hs, x, y);
  });
  function kur(boy) {
    const en = Math.ceil((x1 - x0) / boy) + 2, yuk = Math.ceil((y1 - y0) / boy) + 2, pay = new Float64Array(en * yuk);
    for (let r = 1; r < yuk - 1; r++) {
      for (let s = 1; s < en - 1; s++) {
        for (const a of [-0.3, 0, 0.3]) {
          for (const b of [-0.3, 0, 0.3]) pay[r * en + s] += dolu(x0 + (s - 0.5 + a) * boy, y0 + (r - 0.5 + b) * boy) / 9;
        }
      }
    }
    return { en, yuk, pay, boy, x: (i) => x0 + (i % en - 0.5) * boy, y: (i) => y0 + (Math.floor(i / en) - 0.5) * boy };
  }
  // Yarısından çoğu dolu kare sayısı aranan sayıya inene kadar kareler büyütülür
  let alt = 40, ust = 200, g;
  for (let i = 0; i < 14; i++) {
    const orta = (alt + ust) / 2;
    g = kur(orta);
    if (g.pay.filter((p) => p > 0.5).length >= adet) alt = orta; else ust = orta;
  }
  g = kur(alt);
  g.secilen = Array.from(g.pay.keys()).sort((a, b) => g.pay[b] - g.pay[a] || a - b).slice(0, adet);
  return g;
}

// ---- 3. En ucuz eşleştirme (Macar yöntemi); maliyet n×n ----
function eslestir(maliyet) {
  const n = maliyet.length, u = new Float64Array(n + 1), v = new Float64Array(n + 1);
  const p = new Int32Array(n + 1), yol = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    const enAz = new Float64Array(n + 1).fill(Infinity), goruldu = new Uint8Array(n + 1);
    let j0 = 0;
    p[0] = i;
    do {
      goruldu[j0] = 1;
      let fark = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (goruldu[j]) continue;
        const m = maliyet[p[j0] - 1][j - 1] - u[p[j0]] - v[j];
        if (m < enAz[j]) { enAz[j] = m; yol[j] = j0; }
        if (enAz[j] < fark) { fark = enAz[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (goruldu[j]) { u[p[j]] += fark; v[j] -= fark; } else enAz[j] -= fark;
      }
      j0 = j1;
    } while (p[j0]);
    do { p[j0] = p[yol[j0]]; j0 = yol[j0]; } while (j0);
  }
  return Array.from(p).slice(1).map((i) => i - 1);              // sütun -> satır
}

// ---- 4. Değiş tokuşlarla iyileştirme ----
function iyilestir(g, sahip, merkezler, komsular) {
  const adet = merkezler.length, yonler = [1, -1, g.en, -g.en];
  const sinir = new Int32Array(adet * adet);                    // iki çevrenin ortak kenar sayısı
  const gercek = new Uint8Array(adet * adet);
  komsular.forEach((k) => { const [a, b] = k.split(',').map(Number); gercek[a * adet + b] = gercek[b * adet + a] = 1; });
  const hucreler = merkezler.map(() => new Set());
  sahip.forEach((c, i) => { if (c >= 0) hucreler[c].add(i); });

  const uzaklik = (i, c) => ((g.x(i) - merkezler[c].x) ** 2 + (g.y(i) - merkezler[c].y) ** 2) / g.boy ** 2;
  const yerCezasi = (i, c) => (c < 0 ? CEZA.bosluk * g.pay[i] : CEZA.uzaklik * uzaklik(i, c) + CEZA.disari * (1 - g.pay[i]));
  const ciftCezasi = (a, b) => (gercek[a * adet + b] ? (sinir[a * adet + b] ? 0 : CEZA.eksikKomsu) : (sinir[a * adet + b] ? CEZA.yanlisKomsu : 0));

  function parca(c) {                                           // çevrenin ayrı parça sayısı
    const kalan = new Set(hucreler[c]);
    let n = 0;
    while (kalan.size) {
      const yigin = [kalan.values().next().value];
      kalan.delete(yigin[0]);
      n++;
      while (yigin.length) { const i = yigin.pop(); for (const y of yonler) if (kalan.delete(i + y)) yigin.push(i + y); }
    }
    return n;
  }

  // Karenin sahibini değiştirir, cezadaki farkı döndürür (bitişiklik dışında)
  function ver(i, yeni) {
    const eski = sahip[i];
    let fark = yerCezasi(i, yeni) - yerCezasi(i, eski);
    for (const [c, isaret] of [[eski, -1], [yeni, 1]]) {
      for (const y of yonler) {
        const k = sahip[i + y];
        if (k === c) continue;
        fark += isaret * CEZA.kenar;
        if (c < 0 || k < 0) continue;
        fark -= ciftCezasi(c, k);
        sinir[c * adet + k] += isaret; sinir[k * adet + c] += isaret;
        fark += ciftCezasi(c, k);
      }
    }
    if (eski >= 0) hucreler[eski].delete(i);
    if (yeni >= 0) hucreler[yeni].add(i);
    sahip[i] = yeni;
    return fark;
  }

  // Başlangıç: ortak kenarlar
  sahip.forEach((c, i) => {
    if (c >= 0) for (const y of yonler) { const k = sahip[i + y]; if (k >= 0 && k !== c) sinir[c * adet + k]++; }
  });
  const parcalar = merkezler.map((_, c) => parca(c));
  const kenarda = (i) => i % g.en === 0 || i % g.en === g.en - 1 || i < g.en || i >= g.en * (g.yuk - 1);

  for (let t = 0; t < DENEME; t++) {
    const isi = 4 * Math.pow(0.01, t / DENEME);
    // a çevresi, komşu karedeki i'yi alır; karşılığında i'nin eski sahibine k karesini verir
    const a = secilen(adet), benim = [...hucreler[a]];
    const i = benim[secilen(benim.length)] + yonler[secilen(4)], b = sahip[i];
    if (b === a || kenarda(i)) continue;
    const k = benim[secilen(benim.length)];
    if (b >= 0 ? !yonler.some((y) => sahip[k + y] === b) : !yonler.some((y) => sahip[k + y] < 0)) continue;
    let fark = ver(i, a) + ver(k, b);
    const pa = parca(a), pb = b < 0 ? 0 : parca(b);
    fark += CEZA.kopuk * (pa - parcalar[a] + (b < 0 ? 0 : pb - parcalar[b]));
    if (fark <= 0 || rastgele() < Math.exp(-fark / isi)) {
      parcalar[a] = pa;
      if (b >= 0) parcalar[b] = pb;
    } else {
      ver(k, a); ver(i, b);
    }
  }
  return { hucreler, parcalar };
}

// ---- Nitelik ----
/** Sıra korelasyonu (Spearman); eşit değerler ortalama sıra alır */
function siraKorelasyonu(a, b) {
  const sira = (d) => d.map((x) => d.filter((y) => y < x).length + (d.filter((y) => y === x).length - 1) / 2);
  const p = sira(a), q = sira(b), o = (a.length - 1) / 2;
  const carp = (s, t) => s.reduce((w, x, i) => w + (x - o) * (t[i] - o), 0);
  return carp(p, q) / Math.sqrt(carp(p, p) * carp(q, q));
}

function yerlestir(duzen) {
  durum = TOHUM;
  const harita = cevreleriOku(duzen), { cevreler } = harita;
  const bicimler = esnet(harita), merkezler = bicimler.map(merkez), adet = cevreler.reduce((t, c) => t + c.mv, 0);
  const g = izgara(bicimler, adet), isteyen = cevreler.flatMap((c, i) => Array(c.mv).fill(i));
  const eslesen = eslestir(isteyen.map((c) => g.secilen.map((i) => (g.x(i) - merkezler[c].x) ** 2 + (g.y(i) - merkezler[c].y) ** 2)));
  const sahip = new Int32Array(g.en * g.yuk).fill(-1);
  g.secilen.forEach((i, j) => { sahip[i] = isteyen[eslesen[j]]; });
  const { hucreler, parcalar } = iyilestir(g, sahip, merkezler, harita.komsular);

  // Boş kenar satır ve sütunları atılır
  const dolu = [...sahip.keys()].filter((i) => sahip[i] >= 0);
  const sut = dolu.map((i) => i % g.en), sat = dolu.map((i) => Math.floor(i / g.en));
  const s0 = Math.min(...sut), r0 = Math.min(...sat);
  const kareler = hucreler.map((h) => [...h].sort((x, y) => x - y).map((i) => [i % g.en - s0, Math.floor(i / g.en) - r0]));

  const bulunan = new Set();
  sahip.forEach((a, i) => [1, g.en].forEach((y) => {
    const b = sahip[i + y];
    if (a >= 0 && b >= 0 && a !== b) bulunan.add(Math.min(a, b) + ',' + Math.max(a, b));
  }));
  const korunan = [...harita.komsular].filter((k) => bulunan.has(k)).length;
  const orta = (eksen) => kareler.map((k) => k.reduce((t, n) => t + n[eksen], 0) / k.length);
  console.log(duzen + ': ' + cevreler.length + ' çevre, ' + dolu.length + ' kare, ızgara ' + (Math.max(...sut) - s0 + 1) + '×' + (Math.max(...sat) - r0 + 1) +
    '\n  bitişik olmayan çevre: ' + parcalar.filter((p) => p > 1).length +
    '\n  gerçek yerle sıra korelasyonu: batı–doğu ' + siraKorelasyonu(orta(0), cevreler.map((c) => c.etiket.x)).toFixed(3) +
    ', kuzey–güney ' + siraKorelasyonu(orta(1), cevreler.map((c) => c.etiket.y)).toFixed(3) +
    '\n  korunan komşuluk: ' + korunan + ' / ' + harita.komsular.size + '; haritada olmayan komşuluk: ' + (bulunan.size - korunan) +
    '\n  korunamayan: ' + [...harita.komsular].filter((k) => !bulunan.has(k)).map((k) => k.split(',').map((i) => cevreler[i].kod).join('~')).join(' '));
  return {
    en: Math.max(...sut) - s0 + 1, boy: Math.max(...sat) - r0 + 1,
    satirlar: cevreler.map((c, i) => JSON.stringify(c.kod) + ':' + JSON.stringify(kareler[i])).join(',\n')
  };
}

const govde = DUZENLER.map((d) => {
  const y = yerlestir(d);
  return JSON.stringify(d) + ':{"en":' + y.en + ',"boy":' + y.boy + ',"cevreler":{\n' + y.satirlar + '\n}}';
}).join(',\n');
fs.writeFileSync(path.join(kok, 'veri/kutu-yerlesim.js'),
  '/* Eşit alanlı kutu haritasının yerleşimi: çevre kodu -> karelerin [sütun, satır] yerleri; kare sayısı = milletvekili sayısı.\n' +
  '   Sınırlar: Wikimedia Commons haritası, M. Dörrbecker (Chumwa) / © OpenStreetMap katkıcıları (ODbL); bkz. LISANS-ATIF.md.\n' +
  '   araclar/kutu-yerlesim.js ile üretilmiştir, elle düzenlemeyin. */\n' +
  'window.KutuYerlesim = {\n' + govde + '\n};\n');
