/*
 * Seçim haritası paneli. Hesap ve biçim işleri secim-ortak.js dosyasındadır;
 * başka bağımlılığı kutuphane/turkiye-haritasi.js ve veri/ dosyalarıdır.
 *
 *   SecimPaneli.yukle(veri)            sonuçları gösterir; yeni veri geldikçe yeniden çağrılır
 *   SecimPaneli.hesapla(duzey, kod)    birimin hesaplanmış sonucu; duzey: 'il' | 'cevre' | 'ilce' | 'ulke'
 *   SecimPaneli.durum()                { duzey, duzen, icinde, secili }
 *   SecimPaneli.harita                 kütüphanenin harita nesnesi
 *
 * Panel hiçbir yerden veri çekmez. Veri biçimi README'dedir.
 */
(function (global) {
  'use strict';

  var O = global.SecimOrtak, DUZENLER = O.DUZENLER, cevreSeviyesi = O.cevreSeviyesi;
  var el = function (id) { return document.getElementById(id); };

  var veri = null;                         // son yüklenen veri
  var sonuclar = null;                     // verinin seçili düzene göre hesabı
  // icinde: ilçelerine inilen il/çevre kodu; secili: seçili birimin kodu
  var durum = { duzey: 'il', duzen: '2026', icinde: null, secili: null };

  function birimler(duzey) {
    return duzey === 'il' ? O.iller : duzey === 'ilce' ? O.ilceler : O.cevreler[durum.duzen];
  }

  function hesapla(duzey, kod) {
    return sonuclar && sonuclar.hesapla(duzey, kod);
  }

  // ---- Harita ----------------------------------------------------------------
  function boya() {
    ['ilce', 'il', 'cevre'].forEach(function (duzey) {
      var seviye = duzey === 'cevre' ? cevreSeviyesi(durum.duzen) : duzey;
      harita.data(sonuclar.satirlar(duzey), O.partiKurali(sonuclar.partiler, seviye));
    });
  }

  var harita = global.TurkiyeHaritasi.create('#harita', O.haritaAyarlari({
    level: durum.duzey,
    dataPath: 'veri/',
    tooltip: function (kayit) { return O.ipucu(kayit.name, hesapla(gorunenDuzey(), kayit.code)); },
    onSelect: function (secilenler) {
      durum.secili = secilenler.length ? secilenler[0].code : null;
      yaz();
    }
  }));

  // ---- Gezinme ---------------------------------------------------------------
  // Ekrandaki birimlerin düzeyi (ile/çevreye inilmişse ilçe)
  function gorunenDuzey() {
    return durum.icinde ? 'ilce' : durum.duzey;
  }

  /** Durumu değiştirir ve haritayı oraya götürür. Seçim yeni görünümde yoksa kalkar. */
  function git(yeni) {
    Object.assign(durum, yeni);
    var g = !durum.icinde ? { level: durum.duzey === 'cevre' ? cevreSeviyesi(durum.duzen) : durum.duzey }
      : durum.duzey === 'cevre' ? { level: 'ilce', grup: durum.icinde, grupSeviyesi: cevreSeviyesi(durum.duzen) }
      : { level: 'ilce', il: durum.icinde };
    harita.show(g);
    var istenen = durum.secili;
    if (istenen && !harita.get(istenen)) istenen = null;
    harita.select(istenen);                // değiştiyse onSelect yaz() çağırır
    durum.secili = istenen;
    yaz();
  }

  function geri() {
    git({ secili: durum.icinde, icinde: null });
  }

  function duzenDegistir(duzen) {
    durum.duzen = duzen;
    if (veri) {
      sonuclar = O.sonuclar(veri, duzen);
      boya();
    }
    git({});
  }

  // ---- Yan panel ---------------------------------------------------------------
  var partileriYaz = O.partiListesi(el('partiler')), sonListe = '';

  function birimListesiYaz() {
    var anahtar = [durum.duzey, durum.duzen, durum.icinde].join();
    if (anahtar !== sonListe) {
      sonListe = anahtar;
      var kayitlar = harita.get().sort(O.adaGore);
      var ilceMi = gorunenDuzey() === 'ilce' && !durum.icinde;
      el('birim').replaceChildren.apply(el('birim'), [new Option(durum.icinde ? 'Tümü' : 'Türkiye', '')].concat(
        kayitlar.map(function (k) { return new Option(k.name + (ilceMi ? ' (' + O.iller.get(k.il).name + ')' : ''), k.code); })));
    }
    el('birim').value = durum.secili || '';
  }

  function yaz() {
    var icinde = durum.icinde && birimler(durum.duzey).get(durum.icinde);
    // Seçim yoksa inilen birim, o da yoksa Türkiye geneli
    var duzey = durum.secili ? gorunenDuzey() : icinde ? durum.duzey : 'ulke';
    var kod = durum.secili || durum.icinde, birim = duzey === 'ulke' ? null : birimler(duzey).get(kod);
    var h = hesapla(duzey, kod);

    O.basili(el('duzeyler'), 'duzey', durum.duzey);
    O.basili(el('duzenler'), 'duzen', durum.duzen);
    el('geri').hidden = !icinde;
    el('konum').textContent = icinde ? icinde.name + ' ilçeleri' : 'Türkiye — ' + { il: 'iller', cevre: 'seçim çevreleri', ilce: 'ilçeler' }[durum.duzey];
    birimListesiYaz();

    el('birim-ad').textContent = birim ? birim.name : 'Türkiye geneli';
    var alt = birim ? [O.DUZEY_ADI[duzey]] : [];
    if (duzey === 'ilce') alt = [O.iller.get(birim.il).name + ' ilçesi'];
    if (duzey === 'cevre') alt.push(birim.milletvekili + ' milletvekili (' + durum.duzen + ' düzeni)');
    el('birim-alt').textContent = alt.join(' · ');
    el('in').hidden = !(durum.secili && !durum.icinde && durum.duzey !== 'ilce');

    el('onde').textContent = O.ondeYazisi(h);
    partileriYaz(h);
    O.sayilariYaz(el('sayilar'), h);
  }

  // ---- Veri yükleme --------------------------------------------------------------
  function denetle(v) {
    function sart(tamam, ileti) { if (!tamam) throw new Error('SecimPaneli.yukle: ' + ileti); }
    sart(v && v.secim && Array.isArray(v.partiler) && v.sonuclar, '{secim, partiler, sonuclar} bekleniyor.');
    sart(DUZENLER.indexOf(String(v.secim.duzen)) >= 0, 'secim.duzen "2023" ya da "2026" olmalı.');
    sart(v.partiler.length && v.partiler.every(function (p) { return p.kod && p.ad && p.renk; }), 'her partide kod, ad ve renk olmalı.');
    sart(['il', 'cevre', 'ilce'].some(function (d) { return v.sonuclar[d]; }), 'sonuclar içinde il, cevre ya da ilce olmalı.');
  }

  /** Sonuçları gösterir. Görünüm ve seçim korunur; hatalı veride hata fırlatır, ekrandaki kalır. */
  function yukle(v) {
    denetle(v);
    var onceki = { veri: veri, sonuclar: sonuclar, duzen: durum.duzen };
    var ilk = !veri;
    veri = Object.assign({}, v, { secim: Object.assign({}, v.secim, { duzen: String(v.secim.duzen) }) });
    if (ilk) durum.duzen = veri.secim.duzen;
    try {
      sonuclar = O.sonuclar(veri, durum.duzen);
      boya();
    } catch (e) {
      veri = onceki.veri; sonuclar = onceki.sonuclar; durum.duzen = onceki.duzen;
      if (veri) boya();
      throw e;
    }
    el('secim-ad').textContent = veri.secim.ad || 'Seçim';
    var tarih = veri.secim.tarih && new Date(veri.secim.tarih + 'T12:00:00');
    el('secim-alt').textContent = tarih ? tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    el('ornek-uyari').hidden = veri.secim.ornek === false;   // açıkça "ornek: false" denmedikçe uyarı kalır
    yaz();
  }

  // ---- Düğmeler ------------------------------------------------------------------
  el('duzeyler').addEventListener('click', function (e) {
    if (e.target.dataset.duzey) git({ duzey: e.target.dataset.duzey, icinde: null });
  });
  el('duzenler').addEventListener('click', function (e) {
    if (e.target.dataset.duzen) duzenDegistir(e.target.dataset.duzen);
  });
  el('geri').addEventListener('click', geri);
  el('in').addEventListener('click', function () { git({ icinde: durum.secili, secili: null }); });
  el('birim').addEventListener('change', function () { harita.select(this.value || null); });
  el('tam-ekran').hidden = !document.fullscreenEnabled;
  el('tam-ekran').addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
  document.addEventListener('fullscreenchange', function () {
    el('tam-ekran').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran';
  });

  global.SecimPaneli = {
    harita: harita,
    yukle: yukle,
    hesapla: hesapla,
    veri: function () { return veri; },
    durum: function () { return Object.assign({}, durum); }
  };
  harita.ready.then(yaz);
})(window);
