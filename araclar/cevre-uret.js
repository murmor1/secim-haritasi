#!/usr/bin/env node
/*
 * kaynak/secim-cevreleri.json -> veri/secim-cevreleri-2023.js ve veri/secim-cevreleri-2026.js
 *
 *   node araclar/cevre-uret.js
 *
 * İlçe listesi ya da milletvekili sayısı düzeltilecekse JSON dosyasını düzeltip bunu yeniden çalıştırın.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { uret } = require('./grup-uret.js');

const kok = path.join(__dirname, '..');
const kaynak = JSON.parse(fs.readFileSync(path.join(kok, 'kaynak/secim-cevreleri.json'), 'utf8'));
const duzenler = {
  2023: { cevreler: kaynak.cevreler, aciklama: 'Seçim çevreleri: YSK Karar 71, Resmî Gazete 3.3.2023/32121.' },
  2026: { cevreler: kaynak.gelecek_secim_cevreleri.cevreler, aciklama: 'Seçim çevreleri: YSK Karar 2026/109, Resmî Gazete 3.3.2026/33185.' }
};

for (const [yil, { cevreler, aciklama }] of Object.entries(duzenler)) {
  const { metin, rapor, uyari } = uret({
    level: 'secim-cevreleri-' + yil,
    aciklama,
    items: cevreler.map((c) => ({
      code: c.kod,
      name: c.ad,
      label: c.ilceler ? c.ad.replace(/ (\d+)\. Bölge$/, ' $1') : undefined,   // "Ankara 1"
      members: c.ilceler || c.il,
      milletvekili: c.milletvekili
    }))
  }, path.join(kok, 'veri'));
  if (uyari.length) throw new Error(yil + ': ' + uyari.join(' '));
  fs.writeFileSync(path.join(kok, 'veri/secim-cevreleri-' + yil + '.js'), metin);
  console.log(yil + ' düzeni: ' + cevreler.length + ' çevre, ' + cevreler.reduce((t, c) => t + c.milletvekili, 0) + ' milletvekili');
  rapor.forEach((s) => console.log('  ' + s));
}
