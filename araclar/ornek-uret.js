#!/usr/bin/env node
/*
 * UYDURMA örnek seçim sonucu üretir -> ornek-veri/ornek-secim.js
 *
 *   node araclar/ornek-uret.js [tohum]
 *
 * Partiler, oylar, seçmen ve sandık sayıları kurmacadır; hiçbir gerçek seçimin sonucu
 * kullanılmaz. Aynı tohum her zaman aynı dosyayı verir.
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

const sonuc = {};
ilceler.forEach((ilce, sira) => {
  ilEtkisi[ilce.il] = ilEtkisi[ilce.il] || PARTILER.map(() => normal() * 0.22);
  const guc = odaklar.map((o, i) => Math.exp(o.taban + ilEtkisi[ilce.il][i] + normal() * 0.2 + o.noktalar.reduce((t, n) => {
    const uzak = ((ilce.label.x - n.x) ** 2 + (ilce.label.y - n.y) ** 2) / (2 * n.en ** 2);
    return t + n.guc * Math.exp(-uzak);
  }, 0)));
  const toplam = guc.reduce((a, b) => a + b, 0);
  const secmen = Math.max(900, Math.round(ilMv[ilce.il] * 104000 * agirlik[sira] / ilAgirlik[ilce.il]));
  const oyKullanan = Math.round(secmen * arasi(0.74, 0.92));
  const gecerli = Math.round(oyKullanan * arasi(0.965, 0.99));
  const oylar = {};
  let kalan = gecerli;
  PARTILER.forEach((p, i) => {
    oylar[p.kod] = i === PARTILER.length - 1 ? kalan : Math.min(kalan, Math.round(gecerli * guc[i] / toplam));
    kalan -= oylar[p.kod];
  });
  const sandik = Math.ceil(secmen / 330);
  sonuc[ilce.code] = { oylar, gecerli, oyKullanan, secmen, acilanSandik: sandik, toplamSandik: sandik };
});

const veri = {
  secim: { ad: 'Örnek Genel Seçim', tarih: '2030-01-06', duzen: '2026', ornek: true },
  partiler: PARTILER,
  sonuclar: { ilce: '@' }
};
const govde = JSON.stringify(veri, null, 1).replace('"@"', () => '{\n' +
  Object.entries(sonuc).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}');
fs.writeFileSync(path.join(kok, 'ornek-veri/ornek-secim.js'),
  '/* ÖRNEK VERİ — gerçek seçim sonucu değildir. Partiler ve bütün sayılar uydurmadır.\n' +
  '   araclar/ornek-uret.js ile üretilmiştir (tohum: ' + TOHUM + ').\n' +
  '   İlçe kodları harita verisinden gelir; bkz. LISANS-ATIF.md. */\n' +
  '(window.SecimVerileri = window.SecimVerileri || {}).ornek = ' + govde + ';\n');

const genel = PARTILER.map((p) => [p.kod, Object.values(sonuc).reduce((t, s) => t + s.oylar[p.kod], 0)]);
const hepsi = genel.reduce((t, g) => t + g[1], 0);
console.log(ilceler.length + ' ilçe; ' + genel.map(([k, n]) => k + ' %' + (100 * n / hepsi).toFixed(1)).join('  '));
