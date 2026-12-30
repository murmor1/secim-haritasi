/*
 * Seçim haritası paneli. Bağımlılığı yalnızca kutuphane/turkiye-haritasi.js ve veri/ dosyalarıdır.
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

  var HARITA = global.TurkiyeHaritasiVeri;
  var DUZENLER = ['2023', '2026'];
  var DUZEY_ADI = { il: 'İl', cevre: 'Seçim çevresi', ilce: 'İlçe' };
  var ESIT = '=';                          // iki parti başa başsa haritadaki değer
  var TAM_RENK_FARKI = 30;                 // bu puan farkında parti rengi tam koyulukta

  var el = function (id) { return document.getElementById(id); };
  var sayi = function (n) { return n.toLocaleString('tr-TR'); };
  var yuzde = function (oran) {
    return '%' + (oran * 100).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };
  var cevreSeviyesi = function (duzen) { return 'secim-cevreleri-' + duzen; };

  // Birimler: duzey -> kod -> harita kaydı
  function dizinle(items) {
    return new Map(items.map(function (i) { return [i.code, i]; }));
  }
  var iller = dizinle(HARITA.iller.items), ilceler = dizinle(HARITA.ilceler.items), cevreler = {}, ilceninCevresi = {};
  DUZENLER.forEach(function (d) {
    var items = HARITA[cevreSeviyesi(d)].items;
    cevreler[d] = dizinle(items);
    ilceninCevresi[d] = new Map();
    items.forEach(function (c) {
      if (Array.isArray(c.members)) c.members.forEach(function (i) { ilceninCevresi[d].set(i, c.code); });
    });
  });

  var veri = null;                         // son yüklenen veri
  var partiler = new Map();                // kod -> parti
  var tablo = { il: new Map(), cevre: new Map(), ilce: new Map(), ulke: new Map() };   // kod -> ham sonuç
  // icinde: ilçelerine inilen il/çevre kodu; secili: seçili birimin kodu
  var durum = { duzey: 'il', duzen: '2026', icinde: null, secili: null };

  // ---- Hesap -----------------------------------------------------------------
  function birimler(duzey) {
    return duzey === 'il' ? iller : duzey === 'ilce' ? ilceler : cevreler[durum.duzen];
  }

  // Alt birimlerin sonuçlarını üst birimin koduna göre toplar
  function topla(kaynak, ustKod) {
    var sonuc = new Map();
    kaynak.forEach(function (s, kod) {
      var ust = ustKod(kod), t = sonuc.get(ust);
      if (!t) sonuc.set(ust, t = { oylar: {} });
      Object.keys(s.oylar || {}).forEach(function (p) { t.oylar[p] = (t.oylar[p] || 0) + s.oylar[p]; });
      ['gecerli', 'oyKullanan', 'secmen', 'acilanSandik', 'toplamSandik'].forEach(function (a) {
        if (s[a] != null) t[a] = (t[a] || 0) + s[a];
      });
    });
    return sonuc;
  }

  // Verilen düzeyler olduğu gibi kullanılır, verilmeyenler alt düzeyden toplanır
  function tablolariKur(v, duzen) {
    var s = v.sonuclar, t = {};
    t.ilce = new Map(Object.entries(s.ilce || {}));
    if (s.cevre && v.secim.duzen === duzen) t.cevre = new Map(Object.entries(s.cevre));
    else t.cevre = topla(t.ilce, function (kod) { return ilceninCevresi[duzen].get(kod) || kod.split('-')[0]; });
    if (s.il) t.il = new Map(Object.entries(s.il));
    else if (s.ilce) t.il = topla(t.ilce, function (kod) { return kod.split('-')[0]; });
    else t.il = topla(new Map(Object.entries(s.cevre || {})), function (kod) { return kod.split('-')[0]; });
    t.ulke = topla(t.il, function () { return 'tr'; });
    return t;
  }

  /** Birimin sonucu: partiler (çoktan aza), kazanan, fark (puan), oranlar. Oy yoksa null. */
  function hesapla(duzey, kod) {
    var s = tablo[duzey].get(duzey === 'ulke' ? 'tr' : String(kod));
    if (!s) return null;
    var liste = [], toplam = 0;
    partiler.forEach(function (p) {
      var oy = Number(s.oylar && s.oylar[p.kod]) || 0;
      toplam += oy;
      liste.push({ kod: p.kod, ad: p.ad, renk: p.renk, oy: oy });
    });
    var gecerli = s.gecerli != null ? s.gecerli : toplam;
    if (!(gecerli > 0) || !toplam) return null;
    liste.forEach(function (p) { p.oran = p.oy / gecerli; });
    liste.sort(function (a, b) { return b.oy - a.oy; });
    var ikinci = liste[1] ? liste[1].oy : 0;
    return {
      partiler: liste,
      kazanan: liste[0].oy > ikinci ? liste[0].kod : null,
      fark: (liste[0].oy - ikinci) / gecerli * 100,
      gecerli: gecerli,
      diger: gecerli - toplam,             // listede olmayan partiler ve bağımsızlar
      secmen: s.secmen,
      katilim: s.secmen ? (s.oyKullanan != null ? s.oyKullanan : gecerli) / s.secmen : null,
      acilanSandik: s.acilanSandik,
      toplamSandik: s.toplamSandik,
      sandikOrani: s.toplamSandik ? s.acilanSandik / s.toplamSandik : null
    };
  }

  // ---- Harita ----------------------------------------------------------------
  function kural(seviye) {
    var renkler = {};
    partiler.forEach(function (p) { renkler[p.kod] = p.renk; });
    return {
      type: 'category', level: seviye, colors: renkler, other: '#a3a3a3', noDataPattern: 'cizgi', noDataColor: '#eee',
      intensity: { field: 'fark', domain: [0, TAM_RENK_FARKI], min: 0.4, title: 'Fark (puan)' },
      flash: true,                         // önde olan değişince birim yanıp söner
      format: function (kod) { return partiler.get(kod).ad; }
    };
  }

  function boya() {
    ['ilce', 'il', 'cevre'].forEach(function (duzey) {
      var satirlar = {};
      tablo[duzey].forEach(function (_, kod) {
        var h = hesapla(duzey, kod);
        if (h) satirlar[kod] = { value: h.kazanan || ESIT, fark: h.fark };
      });
      var seviye = duzey === 'cevre' ? cevreSeviyesi(durum.duzen) : duzey;
      harita.data(satirlar, kural(seviye));
    });
  }

  function dugum(ad, metin, sinif) {
    var d = document.createElement(ad);
    if (metin != null) d.textContent = metin;
    if (sinif) d.className = sinif;
    return d;
  }

  function ipucu(kayit) {
    var h = hesapla(gorunenDuzey(), kayit.code), kutu = dugum('div');
    kutu.appendChild(dugum('b', kayit.name));
    if (!h) {
      kutu.appendChild(dugum('div', 'Henüz sonuç yok'));
      return kutu;
    }
    h.partiler.slice(0, 3).forEach(function (p) {
      var satir = kutu.appendChild(dugum('div')), renk = satir.appendChild(dugum('span'));
      satir.style.cssText = 'display:flex;align-items:center;gap:6px;margin-top:3px';
      renk.style.cssText = 'width:10px;height:10px;border-radius:2px';
      renk.style.background = p.renk;
      satir.appendChild(dugum('span', p.ad)).style.flex = '1';
      satir.appendChild(dugum('b', yuzde(p.oran))).style.marginLeft = '10px';
    });
    if (h.sandikOrani != null) {
      kutu.appendChild(dugum('div', 'Açılan sandık ' + yuzde(h.sandikOrani))).style.cssText = 'margin-top:4px;color:#555';
    }
    return kutu;
  }

  var harita = global.TurkiyeHaritasi.create('#harita', {
    level: durum.duzey,
    groups: DUZENLER.map(cevreSeviyesi),
    dataPath: 'veri/',
    colors: '#eee',
    borderColor: '#fff',
    parentBorderColor: '#333',
    fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
    shadow: false,
    hoverMode: 'outline',
    hoverColor: '#555',
    selectable: true,
    legend: { position: 'below', otherLabel: 'Eşitlik', noDataLabel: 'Henüz sonuç yok' },
    tooltip: ipucu,
    onSelect: function (secilenler) {
      durum.secili = secilenler.length ? secilenler[0].code : null;
      yaz();
    }
  });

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
      tablo = tablolariKur(veri, duzen);
      boya();
    }
    git({});
  }

  // ---- Yan panel ---------------------------------------------------------------
  function basili(kap, alan, deger) {
    el(kap).querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset[alan] === deger);
    });
  }

  var partiSatirlari = new Map(), sonSira = '', sonListe = '';

  function partileriYaz(h) {
    var liste = el('partiler'), gosterilen = h ? h.partiler.slice() : [];
    if (h && h.diger > 0) gosterilen.push({ kod: '', ad: 'Diğer', renk: '#a3a3a3', oy: h.diger, oran: h.diger / h.gecerli });
    gosterilen.forEach(function (p) {
      var s = partiSatirlari.get(p.kod);
      if (!s) {
        s = { li: dugum('li') };
        s.ad = s.li.appendChild(dugum('span', null, 'ad'));
        s.oran = s.li.appendChild(dugum('b'));
        s.oy = s.li.appendChild(dugum('span', null, 'soluk'));
        s.cubuk = s.li.appendChild(dugum('div', null, 'ray')).appendChild(dugum('div'));
        partiSatirlari.set(p.kod, s);
      }
      s.ad.textContent = p.ad;
      s.oran.textContent = yuzde(p.oran);
      s.oy.textContent = sayi(p.oy) + ' oy';
      s.cubuk.style.width = p.oran * 100 + '%';
      s.cubuk.style.background = p.renk;
    });
    // Yalnızca sıra değişince taşı; yoksa çubukların genişleme hareketi kesilir
    var sira = gosterilen.map(function (p) { return p.kod; }).join();
    if (sira === sonSira) return;
    sonSira = sira;
    liste.replaceChildren.apply(liste, gosterilen.map(function (p) { return partiSatirlari.get(p.kod).li; }));
  }

  function birimListesiYaz() {
    var anahtar = [durum.duzey, durum.duzen, durum.icinde].join();
    if (anahtar !== sonListe) {
      sonListe = anahtar;
      var kayitlar = harita.get().sort(function (a, b) { return a.name.localeCompare(b.name, 'tr', { numeric: true }); });
      var ilceMi = gorunenDuzey() === 'ilce' && !durum.icinde;
      el('birim').replaceChildren.apply(el('birim'), [new Option(durum.icinde ? 'Tümü' : 'Türkiye', '')].concat(
        kayitlar.map(function (k) { return new Option(k.name + (ilceMi ? ' (' + iller.get(k.il).name + ')' : ''), k.code); })));
    }
    el('birim').value = durum.secili || '';
  }

  function yaz() {
    var icinde = durum.icinde && birimler(durum.duzey).get(durum.icinde);
    // Seçim yoksa inilen birim, o da yoksa Türkiye geneli
    var duzey = durum.secili ? gorunenDuzey() : icinde ? durum.duzey : 'ulke';
    var kod = durum.secili || durum.icinde, birim = duzey === 'ulke' ? null : birimler(duzey).get(kod);
    var h = hesapla(duzey, kod);

    basili('duzeyler', 'duzey', durum.duzey);
    basili('duzenler', 'duzen', durum.duzen);
    el('geri').hidden = !icinde;
    el('konum').textContent = icinde ? icinde.name + ' ilçeleri' : 'Türkiye — ' + { il: 'iller', cevre: 'seçim çevreleri', ilce: 'ilçeler' }[durum.duzey];
    birimListesiYaz();

    el('birim-ad').textContent = birim ? birim.name : 'Türkiye geneli';
    var alt = birim ? [DUZEY_ADI[duzey]] : [];
    if (duzey === 'ilce') alt = [iller.get(birim.il).name + ' ilçesi'];
    if (duzey === 'cevre') alt.push(birim.milletvekili + ' milletvekili (' + durum.duzen + ' düzeni)');
    el('birim-alt').textContent = alt.join(' · ');
    el('in').hidden = !(durum.secili && !durum.icinde && durum.duzey !== 'ilce');

    el('onde').textContent = !h ? 'Henüz sonuç yok.' : !h.kazanan ? 'İlk iki parti başa baş.'
      : h.partiler[0].ad + ' ' + h.fark.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' puan önde.';
    partileriYaz(h);

    var sayilar = !h ? [] : [
      ['Katılım', h.katilim == null ? null : yuzde(h.katilim)],
      ['Açılan sandık', h.sandikOrani == null ? null : yuzde(h.sandikOrani)],
      ['Sandık', h.sandikOrani == null ? null : sayi(h.acilanSandik) + ' / ' + sayi(h.toplamSandik)],
      ['Geçerli oy', sayi(h.gecerli)],
      ['Seçmen (açılan sandıklarda)', h.secmen == null ? null : sayi(h.secmen)]
    ];
    var dl = el('sayilar');
    dl.textContent = '';
    sayilar.forEach(function (s) {
      if (s[1] == null) return;
      dl.appendChild(dugum('dt', s[0]));
      dl.appendChild(dugum('dd', s[1]));
    });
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
    var onceki = { veri: veri, partiler: partiler, tablo: tablo, duzen: durum.duzen };
    var ilk = !veri;
    veri = Object.assign({}, v, { secim: Object.assign({}, v.secim, { duzen: String(v.secim.duzen) }) });
    partiler = new Map(v.partiler.map(function (p) { return [p.kod, p]; }));
    if (ilk) durum.duzen = veri.secim.duzen;
    try {
      tablo = tablolariKur(veri, durum.duzen);
      boya();
    } catch (e) {
      veri = onceki.veri; partiler = onceki.partiler; tablo = onceki.tablo; durum.duzen = onceki.duzen;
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
