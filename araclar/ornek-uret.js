#!/usr/bin/env node
/*
 * UYDURMA örnek seçim sonuçları üretir:
 *   ornek-veri/ornek-secim.js      beş partili seçim (ana panel ve örnekler)
 *   ornek-veri/ornek-onceki.js     aynı partilerle bir önceki seçim (ornekler/karsilastirma.html)
 *   ornek-veri/ornek-iki-aday.js   iki adaylı oylama (ornekler/iki-aday.html)
 *   ornek-veri/ornek-dagilim.js    oy oranları birbirinden uzak beş partili seçim (ornekler/milletvekili-dagilimi.html)
 *
 *   node araclar/ornek-uret.js [tohum]
 *
 * Partiler, oylar, seçmen ve sandık sayıları kurmacadır; hiçbir gerçek seçimin sonucu
 * kullanılmaz. Aynı tohum her zaman aynı dosyaları verir; öteki üç dosya tohum + 1, + 2 ve + 3 ile üretilir.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const kok = path.join(__dirname, '..');
const TOHUM = Number(process.argv[2]) || 47;

const PARTILER = [
  { kod: 'OPL', ad: 'Opal Partisi', renk: '#2aa4a7' },
  { kod: 'GRN', ad: 'Granat Partisi', renk: '#862f67' },
  { kod: 'AMT', ad: 'Ametist Partisi', renk: '#9b7df7' },
  { kod: 'KHR', ad: 'Kehribar Partisi', renk: '#b8801c' },
  { kod: 'NFR', ad: 'Nefrit Partisi', renk: '#3e5e17' }
];

// Tohumlu rastgele sayılar (mulberry32)
let durum = TOHUM;
function rastgele() {
  durum = (durum + 0x6D2B79F5) | 0;
  let t = Math.imul(durum ^ (durum >>> 15), 1 | durum);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const arasi = (a, b) => a + (b - a) * rastgele();
const normal = () => Math.sqrt(-2 * Math.log(1 - rastgele())) * Math.cos(2 * Math.PI * rastgele());

const ortam = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(kok, 'veri/ilceler.js'), 'utf8'), ortam);
const ilceler = ortam.window.TurkiyeHaritasiVeri.ilceler.items;
const kaynak = JSON.parse(fs.readFileSync(path.join(kok, 'kaynak/secim-cevreleri.json'), 'utf8'));

// İlin büyüklüğü milletvekili sayısından kabaca kestirilir; ilçelere dağılım rastgeledir
const ilMv = {}, ilAgirlik = {};
kaynak.gelecek_secim_cevreleri.cevreler.forEach((c) => { ilMv[c.il] = (ilMv[c.il] || 0) + c.milletvekili; });
const agirlik = ilceler.map((i) => {
  const a = Math.exp(normal() * 0.8) * (i.merkez ? 3 : 1);
  ilAgirlik[i.il] = (ilAgirlik[i.il] || 0) + a;
  return a;
});

// Her partinin haritada rastgele yerlerde güçlü olduğu birkaç odak vardır
const odaklar = PARTILER.map((_, i) => ({
  taban: arasi(-0.25, 0.25) - (i === 4 ? 0.3 : 0),
  noktalar: Array.from({ length: 5 }, () => ({ x: arasi(0, 5000), y: arasi(0, 2100), en: arasi(280, 620), guc: arasi(0.5, 1.5) }))
}));
const ilEtkisi = {};

// Geçerli oyu güçlerle orantılı dağıtır; yuvarlama farkı sonuncuya kalır
function dagit(secenekler, guc, gecerli) {
  const toplam = guc.reduce((a, b) => a + b, 0), oylar = {};
  let kalan = gecerli;
  secenekler.forEach((p, i) => {
    oylar[p.kod] = i === secenekler.length - 1 ? kalan : Math.min(kalan, Math.round(gecerli * guc[i] / toplam));
    kalan -= oylar[p.kod];
  });
  return oylar;
}

const sonuc = {};
ilceler.forEach((ilce, sira) => {
  ilEtkisi[ilce.il] = ilEtkisi[ilce.il] || PARTILER.map(() => normal() * 0.22);
  const guc = odaklar.map((o, i) => Math.exp(o.taban + ilEtkisi[ilce.il][i] + normal() * 0.2 + o.noktalar.reduce((t, n) => {
    const uzak = ((ilce.label.x - n.x) ** 2 + (ilce.label.y - n.y) ** 2) / (2 * n.en ** 2);
    return t + n.guc * Math.exp(-uzak);
  }, 0)));
  const secmen = Math.max(900, Math.round(ilMv[ilce.il] * 104000 * agirlik[sira] / ilAgirlik[ilce.il]));
  const oyKullanan = Math.round(secmen * arasi(0.74, 0.92));
  const gecerli = Math.round(oyKullanan * arasi(0.965, 0.99));
  sonuc[ilce.code] = birim(dagit(PARTILER, guc, gecerli), gecerli, oyKullanan, secmen);
});

// Bir sandıkta 330 seçmen; sandıkların hepsi açık
function birim(oylar, gecerli, oyKullanan, secmen) {
  const sandik = Math.ceil(secmen / 330);
  return { oylar, gecerli, oyKullanan, secmen, acilanSandik: sandik, toplamSandik: sandik };
}

// ---- Önceki seçim: bugünkü oranlardan ülke, il ve ilçe düzeyinde rastgele kaymalarla geriye gidilir ----
durum = TOHUM + 1;
const ulkeKaymasi = PARTILER.map(() => normal() * 0.09), ilKaymasi = {};
const onceki = {};
ilceler.forEach((ilce) => {
  const s = sonuc[ilce.code];
  ilKaymasi[ilce.il] = ilKaymasi[ilce.il] || PARTILER.map(() => normal() * 0.1);
  const guc = PARTILER.map((p, i) => s.oylar[p.kod] * Math.exp(ulkeKaymasi[i] + ilKaymasi[ilce.il][i] + normal() * 0.07));
  const secmen = Math.round(s.secmen * arasi(0.91, 0.99));
  const oyKullanan = Math.round(secmen * Math.min(0.95, Math.max(0.68, s.oyKullanan / s.secmen + arasi(-0.04, 0.03))));
  const gecerli = Math.round(oyKullanan * arasi(0.965, 0.99));
  onceki[ilce.code] = birim(dagit(PARTILER, guc, gecerli), gecerli, oyKullanan, secmen);
});

// ---- İki adaylı oylama: adayların partilerle bağı yoktur, odakları ayrıca seçilir ----
durum = TOHUM + 2;
const ADAYLAR = [
  { kod: 'A', ad: 'Aday A', renk: '#4b4fa8' },
  { kod: 'B', ad: 'Aday B', renk: '#b0561f' }
];
const adayOdaklari = Array.from({ length: 12 }, (_, i) => ({
  x: arasi(0, 5000), y: arasi(0, 2100), en: arasi(300, 650), guc: (i % 2 ? -1 : 1) * arasi(0.35, 0.9)
}));
const adayIlEtkisi = {}, ikiAday = {};
ilceler.forEach((ilce) => {
  const s = sonuc[ilce.code];
  if (adayIlEtkisi[ilce.il] == null) adayIlEtkisi[ilce.il] = normal() * 0.18;
  const egilim = adayIlEtkisi[ilce.il] + normal() * 0.16 + adayOdaklari.reduce((t, n) =>
    t + n.guc * Math.exp(-((ilce.label.x - n.x) ** 2 + (ilce.label.y - n.y) ** 2) / (2 * n.en ** 2)), 0);
  const oyKullanan = Math.round(s.secmen * arasi(0.72, 0.9));
  const gecerli = Math.round(oyKullanan * arasi(0.96, 0.985));
  ikiAday[ilce.code] = birim(dagit(ADAYLAR, [Math.exp(egilim), 1], gecerli), gecerli, oyKullanan, s.secmen);
});

// ---- Milletvekili dağılımı için seçim: aynı partiler, oranları birbirinden uzak; Nefrit ülke genelinde %7'nin altında ----
durum = TOHUM + 3;
const BUYUKLUK = [1, 0.86, 0.56, 0.42, 0.175];
const ITTIFAKLAR = [                       // bunlar da kurmacadır
  { kod: 'BIR', ad: 'Birinci İttifak', partiler: ['OPL', 'NFR'] },
  { kod: 'IKI', ad: 'İkinci İttifak', partiler: ['GRN', 'AMT'] }
];
const dagilimOdaklari = PARTILER.map(() =>
  Array.from({ length: 5 }, () => ({ x: arasi(0, 5000), y: arasi(0, 2100), en: arasi(280, 620), guc: arasi(0.3, 1.1) })));
const dagilimIlEtkisi = {}, dagilim = {};
ilceler.forEach((ilce) => {
  const s = sonuc[ilce.code];
  dagilimIlEtkisi[ilce.il] = dagilimIlEtkisi[ilce.il] || PARTILER.map(() => normal() * 0.2);
  const guc = PARTILER.map((p, i) => BUYUKLUK[i] * Math.exp(dagilimIlEtkisi[ilce.il][i] + normal() * 0.15 + dagilimOdaklari[i].reduce((t, n) =>
    t + n.guc * Math.exp(-((ilce.label.x - n.x) ** 2 + (ilce.label.y - n.y) ** 2) / (2 * n.en ** 2)), 0)));
  dagilim[ilce.code] = birim(dagit(PARTILER, guc, s.gecerli), s.gecerli, s.oyKullanan, s.secmen);
});

// ---- Yazma ----
function yaz(dosya, ad, tohum, secim, secenekler, ilce, ek) {
  const veri = Object.assign({ secim: Object.assign(secim, { duzen: '2026', ornek: true }), partiler: secenekler }, ek, { sonuclar: { ilce: '@' } });
  const govde = JSON.stringify(veri, null, 1).replace('"@"', () => '{\n' +
    Object.entries(ilce).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}');
  fs.writeFileSync(path.join(kok, 'ornek-veri', dosya),
    '/* ÖRNEK VERİ — gerçek seçim sonucu değildir. ' + (secenekler === PARTILER ? 'Partiler' : 'Adaylar') + ' ve bütün sayılar uydurmadır.\n' +
    '   araclar/ornek-uret.js ile üretilmiştir (tohum: ' + tohum + ').\n' +
    '   İlçe kodları harita verisinden gelir; bkz. LISANS-ATIF.md. */\n' +
    '(window.SecimVerileri = window.SecimVerileri || {}).' + ad + ' = ' + govde + ';\n');

  const genel = secenekler.map((p) => [p.kod, Object.values(ilce).reduce((t, s) => t + s.oylar[p.kod], 0)]);
  const hepsi = genel.reduce((t, g) => t + g[1], 0);
  console.log(dosya + ': ' + Object.keys(ilce).length + ' ilçe; ' + genel.map(([k, n]) => k + ' %' + (100 * n / hepsi).toFixed(1)).join('  '));
}
yaz('ornek-secim.js', 'ornek', TOHUM, { ad: 'Örnek Genel Seçim', tarih: '2030-01-06' }, PARTILER, sonuc);
yaz('ornek-onceki.js', 'onceki', TOHUM + 1, { ad: 'Örnek Önceki Seçim', tarih: '2025-01-05' }, PARTILER, onceki);
yaz('ornek-iki-aday.js', 'ikiAday', TOHUM + 2, { ad: 'Örnek İki Adaylı Oylama', tarih: '2030-01-20' }, ADAYLAR, ikiAday);
yaz('ornek-dagilim.js', 'dagilim', TOHUM + 3, { ad: 'Örnek Genel Seçim (dağılım)', tarih: '2030-01-06' }, PARTILER, dagilim, { ittifaklar: ITTIFAKLAR });
