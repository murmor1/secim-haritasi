/*
 * Ana panelin ve ornekler/ sayfalarının ortak kısmı: toplama, hesap, sayı biçimleri, harita ayarları.
 * kutuphane/turkiye-haritasi.js ve veri/ dosyalarından sonra eklenir.
 *
 *   var s = SecimOrtak.sonuclar(veri, '2026');
 *   s.hesapla('il', '35')      birimin sonucu; düzey: 'bolge' | 'il' | 'cevre' | 'ilce' | 'ulke'. Oy yoksa null
 *   s.ham('il', '35')          birimin toplanmış ham sayıları
 *   s.satirlar('il')           haritaya verilecek satırlar: { kod: { value: önde olan parti, fark: puan } }
 *   s.partiler                 Map: kod -> { kod, ad, renk }
 */
(function (global) {
  'use strict';

  var HARITA = global.TurkiyeHaritasiVeri;
  var DUZENLER = ['2023', '2026'];
  var ESIT = '=';                          // iki parti başa başsa haritadaki değer
  var TAM_RENK_FARKI = 30;                 // bu puan farkında parti rengi tam koyulukta
  var DIGER_RENK = '#a3a3a3';

  // ---- Biçim -----------------------------------------------------------------
  function sayi(n) { return n.toLocaleString('tr-TR'); }
  function ondalik(n, hane) {
    if (hane == null) hane = 1;
    return n.toLocaleString('tr-TR', { minimumFractionDigits: hane, maximumFractionDigits: hane });
  }
  function yuzde(oran) { return '%' + ondalik(oran * 100); }
  /** Puan farkı: 1 puanın altında iki hane, yoksa bir. Sıfıra yuvarlanacak fark "<0,01" yazılır. */
  function fark(puan) {
    return puan > 0 && puan < 0.005 ? '<0,01' : ondalik(puan, puan < 1 ? 2 : 1);
  }

  function dugum(ad, metin, sinif) {
    var d = document.createElement(ad);
    if (metin != null) d.textContent = metin;
    if (sinif) d.className = sinif;
    return d;
  }

  function adaGore(a, b) { return a.name.localeCompare(b.name, 'tr', { numeric: true }); }

  // ---- Birimler: kod -> harita kaydı --------------------------------------------
  function dizinle(items) {
    return new Map(items.map(function (i) { return [i.code, i]; }));
  }
  function cevreSeviyesi(duzen) { return 'secim-cevreleri-' + duzen; }

  var iller = dizinle(HARITA.iller.items), ilceler = dizinle(HARITA.ilceler.items), cevreler = {}, ilceninCevresi = {};
  var bolgeler = dizinle(HARITA.bolgeler ? HARITA.bolgeler.items : []);   // veri/bolgeler.js isteğe bağlıdır
  // Sayfaya yalnızca bir düzenin dosyası eklenmiş ya da hiçbiri eklenmemiş olabilir
  DUZENLER.filter(function (d) { return HARITA[cevreSeviyesi(d)]; }).forEach(function (d) {
    var items = HARITA[cevreSeviyesi(d)].items;
    cevreler[d] = dizinle(items);
    ilceninCevresi[d] = new Map();
    items.forEach(function (c) {
      if (Array.isArray(c.members)) c.members.forEach(function (i) { ilceninCevresi[d].set(i, c.code); });
    });
  });

  function ilKodu(kod) { return kod.split('-')[0]; }

  /** İlçenin seçim çevresinin kodu; bölünmeyen ilde plaka */
  function cevreKodu(duzen, ilce) { return (ilceninCevresi[duzen] && ilceninCevresi[duzen].get(ilce)) || ilKodu(ilce); }

  // ---- Hesap -----------------------------------------------------------------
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
    if (s.cevre && String(v.secim.duzen) === duzen) t.cevre = new Map(Object.entries(s.cevre));
    else t.cevre = topla(t.ilce, function (kod) { return cevreKodu(duzen, kod); });
    if (s.il) t.il = new Map(Object.entries(s.il));
    else if (s.ilce) t.il = topla(t.ilce, ilKodu);
    else t.il = topla(new Map(Object.entries(s.cevre || {})), ilKodu);
    t.bolge = topla(t.il, function (kod) { return (iller.get(kod) || {}).bolge; });
    t.ulke = topla(t.il, function () { return 'tr'; });
    return t;
  }

  function sonuclar(veri, duzen) {
    var tablo = tablolariKur(veri, duzen);
    var partiler = new Map(veri.partiler.map(function (p) { return [p.kod, p]; }));

    function ham(duzey, kod) {
      return tablo[duzey].get(duzey === 'ulke' ? 'tr' : String(kod)) || null;
    }

    /** Birimin sonucu: partiler (çoktan aza), kazanan, fark (puan), oranlar. Oy yoksa null. */
    function hesapla(duzey, kod) {
      var s = ham(duzey, kod);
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
        diger: gecerli - toplam,           // listede olmayan partiler ve bağımsızlar
        secmen: s.secmen,
        katilim: s.secmen ? (s.oyKullanan != null ? s.oyKullanan : gecerli) / s.secmen : null,
        acilanSandik: s.acilanSandik,
        toplamSandik: s.toplamSandik,
        sandikOrani: s.toplamSandik ? s.acilanSandik / s.toplamSandik : null
      };
    }

    function satirlar(duzey) {
      var sonuc = {};
      tablo[duzey].forEach(function (_, kod) {
        var h = hesapla(duzey, kod);
        if (h) sonuc[kod] = { value: h.kazanan || ESIT, fark: h.fark };
      });
      return sonuc;
    }

    return { partiler: partiler, ham: ham, hesapla: hesapla, satirlar: satirlar };
  }

  // ---- Harita ----------------------------------------------------------------
  /** Kütüphanenin renk kuralı: renk önde olan partiyi, koyuluk farkı gösterir */
  function partiKurali(partiler, seviye) {
    var renkler = {};
    partiler.forEach(function (p) { renkler[p.kod] = p.renk; });
    return {
      type: 'category', level: seviye, colors: renkler, other: DIGER_RENK, noDataPattern: 'cizgi', noDataColor: '#eee',
      intensity: { field: 'fark', domain: [0, TAM_RENK_FARKI], min: 0.4, title: 'Fark (puan)' },
      flash: true,                         // önde olan değişince birim yanıp söner
      format: function (kod) { return partiler.get(kod).ad; }
    };
  }

  /** TurkiyeHaritasi.create() ayarları; ek: sayfaya özgü olanlar */
  function haritaAyarlari(ek) {
    return Object.assign({
      groups: Object.keys(cevreler).map(cevreSeviyesi),
      colors: '#eee',
      borderColor: '#fff',
      parentBorderColor: '#333',
      fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
      shadow: false,
      hoverMode: 'outline',
      hoverColor: '#555',
      selectable: true,
      legend: { position: 'below', otherLabel: 'Eşitlik', noDataLabel: 'Henüz sonuç yok' }
    }, ek);
  }

  /** İpucu kutusu: ad ve ilk üç parti. h: hesapla() sonucu */
  function ipucu(ad, h) {
    var kutu = dugum('div');
    kutu.appendChild(dugum('b', ad));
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

  // ---- Sonuç ayrıntısı ----------------------------------------------------------
  function ondeYazisi(h) {
    return !h ? 'Henüz sonuç yok.' : !h.kazanan ? 'İlk iki parti başa baş.'
      : h.partiler[0].ad + ' ' + fark(h.fark) + ' puan önde.';
  }

  /** Verilen <ul> için parti çubuklarını yazan işlevi döndürür: yaz(hesapla() sonucu) */
  function partiListesi(ul) {
    var satirlar = new Map(), sonSira = '';
    return function (h) {
      var gosterilen = h ? h.partiler.slice() : [];
      if (h && h.diger > 0) gosterilen.push({ kod: '', ad: 'Diğer', renk: DIGER_RENK, oy: h.diger, oran: h.diger / h.gecerli });
      gosterilen.forEach(function (p) {
        var s = satirlar.get(p.kod);
        if (!s) {
          s = { li: dugum('li') };
          s.ad = s.li.appendChild(dugum('span', null, 'ad'));
          s.oran = s.li.appendChild(dugum('b'));
          s.oy = s.li.appendChild(dugum('span', null, 'soluk'));
          s.cubuk = s.li.appendChild(dugum('div', null, 'ray')).appendChild(dugum('div'));
          satirlar.set(p.kod, s);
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
      ul.replaceChildren.apply(ul, gosterilen.map(function (p) { return satirlar.get(p.kod).li; }));
    };
  }

  /** Katılım, sandık ve oy sayılarını <dl> içine yazar */
  function sayilariYaz(dl, h) {
    var sayilar = !h ? [] : [
      ['Katılım', h.katilim == null ? null : yuzde(h.katilim)],
      ['Açılan sandık', h.sandikOrani == null ? null : yuzde(h.sandikOrani)],
      ['Sandık', h.sandikOrani == null ? null : sayi(h.acilanSandik) + ' / ' + sayi(h.toplamSandik)],
      ['Geçerli oy', sayi(h.gecerli)],
      ['Seçmen (açılan sandıklarda)', h.secmen == null ? null : sayi(h.secmen)]
    ];
    dl.textContent = '';
    sayilar.forEach(function (s) {
      if (s[1] == null) return;
      dl.appendChild(dugum('dt', s[0]));
      dl.appendChild(dugum('dd', s[1]));
    });
  }

  /** Düğme grubunda seçili olanı işaretler; alan: düğmelerin data- özniteliği */
  function basili(kap, alan, deger) {
    kap.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset[alan] === deger);
    });
  }

  global.SecimOrtak = {
    DUZENLER: DUZENLER,
    DUZEY_ADI: { bolge: 'Bölge', il: 'İl', cevre: 'Seçim çevresi', ilce: 'İlçe' },
    ESIT: ESIT,
    sayi: sayi, ondalik: ondalik, yuzde: yuzde, fark: fark, dugum: dugum, adaGore: adaGore,
    bolgeler: bolgeler, iller: iller, ilceler: ilceler, cevreler: cevreler, cevreSeviyesi: cevreSeviyesi, cevreKodu: cevreKodu,
    sonuclar: sonuclar,
    partiKurali: partiKurali, haritaAyarlari: haritaAyarlari, ipucu: ipucu,
    ondeYazisi: ondeYazisi, partiListesi: partiListesi, sayilariYaz: sayilariYaz, basili: basili
  };
})(window);
