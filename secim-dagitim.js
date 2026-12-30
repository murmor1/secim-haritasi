/*
 * Milletvekili dağılımı: ülke eşiği (baraj) ve seçim çevresinde D'Hondt usulü. Başka dosyaya bağlı değildir.
 *
 *   var e = SecimDagitim.esik(ulkeOylari, gecerli, ittifaklar, 7);   hangi partiler hesaba katılır
 *   var s = SecimDagitim.cevre(oylar, 5, e, []);                     bir çevrenin sandalyeleri
 *   s.sandalye                                                       { OPL: 3, GRN: 2, AMT: 0 }
 *
 * Kurallar: 2839 sayılı Kanun m.33 (eşik) ve m.34 (dağıtım); kaynaklar README'dedir.
 * Bölümler yuvarlanmaz; a/m ile b/n, a×n ile b×m tam sayıları karşılaştırılarak sıralanır.
 * Son sandalyede eşitlik olursa kanun ad çekilmesini ister. Burada kura yoktur: toplam oyu çok olan,
 * o da eşitse listede önce gelen kazanır ve sonuçtaki "esitlik" alanı bunu bildirir.
 */
(function (global) {
  'use strict';

  function ittifagi(ittifaklar, kod) {
    return (ittifaklar || []).find(function (i) { return i.partiler.indexOf(kod) >= 0; }) || null;
  }

  /**
   * Ülke eşiği: geçerli oyların yüzdesi eşikten BÜYÜK olmalıdır; ittifak partisinde ittifakın toplamına bakılır.
   *   oylar: { parti: oy }; gecerli: ülkedeki geçerli oy; ittifaklar: [{ kod, partiler: [...] }]
   *   -> { partiler: { kod: { gecti, ittifak: kod | null, oy: karşılaştırılan oy } }, gecenler: [...], hicbiri }
   * Hiçbiri geçemezse bütün partiler hesaba katılır (m.34).
   */
  function esik(oylar, gecerli, ittifaklar, yuzde) {
    var partiler = {}, kodlar = Object.keys(oylar);
    kodlar.forEach(function (kod) {
      var i = ittifagi(ittifaklar, kod);
      var oy = i ? i.partiler.reduce(function (t, p) { return t + (oylar[p] || 0); }, 0) : oylar[kod];
      partiler[kod] = { gecti: oy * 100 > gecerli * yuzde, ittifak: i && i.kod, oy: oy };
    });
    var gecenler = kodlar.filter(function (kod) { return partiler[kod].gecti; });
    return { partiler: partiler, gecenler: gecenler.length ? gecenler : kodlar, hicbiri: !gecenler.length };
  }

  /**
   * D'Hondt: her oy 1, 2, 3, … sayılarına bölünür, en büyük bölümler sandalye alır.
   *   adaylar: [{ kod, oy, bagimsiz }]; bağımsız adayın oyu bölünmez
   *   -> { sandalye: { kod: sayı }, kazananlar: [{ kod, oy, bolen }] büyükten küçüğe, esitlik: null | [kod, …] }
   * esitlik: son sandalyede bölümleri eşit olanlar; sırayı eşitlik bozma kuralı belirlemiştir.
   */
  function dhondt(adaylar, adet) {
    var bolumler = [], sandalye = {};
    adaylar.forEach(function (a, sira) {
      sandalye[a.kod] = 0;
      if (!(a.oy > 0)) return;
      for (var b = 1; b <= (a.bagimsiz ? 1 : adet); b++) bolumler.push({ kod: a.kod, oy: a.oy, bolen: b, sira: sira });
    });
    function karsilastir(x, y) { return y.oy * x.bolen - x.oy * y.bolen; }
    bolumler.sort(function (x, y) { return karsilastir(x, y) || y.oy - x.oy || x.sira - y.sira; });
    var kazananlar = bolumler.slice(0, adet), son = kazananlar[adet - 1], sonraki = bolumler[adet];
    kazananlar.forEach(function (k) { sandalye[k.kod]++; });
    return {
      sandalye: sandalye,
      kazananlar: kazananlar.map(function (k) { return { kod: k.kod, oy: k.oy, bolen: k.bolen }; }),
      esitlik: son && sonraki && !karsilastir(son, sonraki)
        ? bolumler.filter(function (b) { return !karsilastir(b, son); }).map(function (b) { return b.kod; }) : null
    };
  }

  /**
   * Bir çevrenin dağıtımı.
   *   oylar: { parti: oy }; adet: çevrenin milletvekili sayısı; esik: esik() sonucu
   *   bloklar: boşsa bugünkü kural — her parti kendi oyuyla hesaba girer (7393 sayılı Kanun, 2022).
   *            İttifak listesi verilirse 2018–2022 kuralı — önce ittifakın toplam oyuyla ittifaka,
   *            sonra aynı usulle ittifakın partilerine (7102 sayılı Kanun, 2018).
   *   -> { sandalye, adimlar: [{ ittifak: kod | null, adaylar, adet, …dhondt() }], esitlik: true | false }
   */
  function cevre(oylar, adet, esik, bloklar) {
    var sandalye = {}, adaylar = [], icerik = {};
    Object.keys(oylar).forEach(function (kod) { sandalye[kod] = 0; });
    esik.gecenler.forEach(function (kod) {
      var aday = { kod: kod, oy: oylar[kod] || 0 }, blok = ittifagi(bloklar, kod);
      if (!blok) { adaylar.push(aday); return; }
      if (!icerik[blok.kod]) {
        icerik[blok.kod] = [];
        adaylar.push({ kod: blok.kod, oy: 0, ittifak: true });
      }
      icerik[blok.kod].push(aday);
      adaylar.find(function (a) { return a.kod === blok.kod; }).oy += aday.oy;
    });

    function adim(ittifak, adaylar, adet) {
      return Object.assign({ ittifak: ittifak, adaylar: adaylar, adet: adet }, dhondt(adaylar, adet));
    }
    var adimlar = [adim(null, adaylar, adet)], ilk = adimlar[0];
    Object.keys(icerik).forEach(function (kod) { adimlar.push(adim(kod, icerik[kod], ilk.sandalye[kod])); });
    adimlar.forEach(function (a) {
      Object.keys(a.sandalye).forEach(function (kod) { if (!icerik[kod]) sandalye[kod] = a.sandalye[kod]; });
    });
    return { sandalye: sandalye, adimlar: adimlar, esitlik: adimlar.some(function (a) { return a.esitlik; }) };
  }

  global.SecimDagitim = { esik: esik, dhondt: dhondt, cevre: cevre };
})(typeof window === 'undefined' ? globalThis : window);
