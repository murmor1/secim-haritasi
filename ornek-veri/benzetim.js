/*
 * Canlı sayım benzetimi — uydurma veriyi sandıklar açılıyormuş gibi parça parça gösterir.
 * Panelin içine karışmaz: dışarıdaki bir sayfanın yapacağı gibi yalnızca SecimPaneli.yukle() çağırır.
 * Gerçek kullanımda bu dosya sayfadan çıkarılır.
 *
 * Sayım düğmeleri olmayan sayfada yalnızca SecimBenzetimi verir (bkz. ornekler/gosterge.html, yayin-ekrani.html).
 */
(function () {
  'use strict';
  var ARALIK = 400, ADIM = 75;             // ms, adım sayısı (yaklaşık 30 saniye)
  var baslat = document.getElementById('sayim'), sifirla = document.getElementById('sayim-sifirla');
  var cubuk = document.getElementById('sayim-ilerleme');
  var tam = null, adim = 0, zaman = null;

  // Koddan üretilen 0–1 arası sabit sayı: her çalıştırmada aynı akış
  function sabit(metin) {
    var h = 2166136261;
    for (var i = 0; i < metin.length; i++) h = Math.imul(h ^ metin.charCodeAt(i), 16777619);
    h ^= h >>> 15;
    h = Math.imul(h, 2246822507);
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  }

  // İlçenin t (0–1) anındaki kısmi sonucu; t = 1 iken tam sonucun aynısı
  function kismi(kod, s, t) {
    var gecikme = 0.45 * sabit(kod), acilan = Math.floor(s.toplamSandik * Math.max(0, (t - gecikme) / (1 - gecikme)) + 1e-9);
    if (!acilan) return { oylar: {}, gecerli: 0, oyKullanan: 0, secmen: 0, acilanSandik: 0, toplamSandik: s.toplamSandik };
    if (acilan === s.toplamSandik) return s;
    // Partilerin oyu eşit hızda gelmez: baştaki sıralama sonradan değişebilir
    var f = acilan / s.toplamSandik, agirlik = {}, toplam = 0, oylar = {}, gecerli = 0;
    Object.keys(s.oylar).forEach(function (p) {
      toplam += agirlik[p] = s.oylar[p] * Math.pow(f, 0.6 * sabit(kod + p) - 0.3);
    });
    Object.keys(agirlik).forEach(function (p) {
      gecerli += oylar[p] = Math.round(s.gecerli * f * agirlik[p] / toplam);
    });
    return {
      oylar: oylar, gecerli: gecerli, oyKullanan: Math.max(gecerli, Math.round(s.oyKullanan * f)),
      secmen: Math.round(s.secmen * f), acilanSandik: acilan, toplamSandik: s.toplamSandik
    };
  }

  // Bütün ilçelerin t anındaki kısmi sonuçları
  function hepsi(ilceler, t) {
    var s = {};
    Object.keys(ilceler).forEach(function (kod) { s[kod] = kismi(kod, ilceler[kod], t); });
    return s;
  }

  window.SecimBenzetimi = { kismi: kismi, hepsi: hepsi };
  if (!baslat) return;

  function goster() {
    var t = adim / ADIM;
    cubuk.value = t;
    if (adim === ADIM) { SecimPaneli.yukle(tam); return; }
    SecimPaneli.yukle(Object.assign({}, tam, { sonuclar: { ilce: hepsi(tam.sonuclar.ilce, t) } }));
  }

  function dur(yazi) {
    clearInterval(zaman);
    zaman = null;
    baslat.textContent = yazi;
  }

  function ilerle() {
    adim++;
    goster();
    if (adim === ADIM) dur('Yeniden başlat');
  }

  baslat.addEventListener('click', function () {
    if (zaman) { dur('Sürdür'); return; }
    if (!tam) tam = SecimPaneli.veri();
    if (adim === ADIM) adim = 0;
    if (!adim) goster();                   // boş harita
    zaman = setInterval(ilerle, ARALIK);
    baslat.textContent = 'Duraklat';
    sifirla.disabled = false;
  });

  sifirla.addEventListener('click', function () {
    dur('Sayımı başlat');
    adim = 0;
    cubuk.value = 1;
    sifirla.disabled = true;
    SecimPaneli.yukle(tam);
  });

  document.getElementById('benzetim').hidden = false;
})();
