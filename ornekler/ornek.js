/* Örnek sayfaların ortak küçük parçaları: düğme grubu, seçilebilir tablo, birim adları, kodun gösterimi. */
(function (global) {
  'use strict';
  var O = global.SecimOrtak, dugum = O.dugum;

  /** Haritanın seviye adı; seçim çevreleri 2026 düzenindendir */
  function seviye(duzey) { return duzey === 'cevre' ? O.cevreSeviyesi('2026') : duzey; }

  /** Aynı adlı ilçeler karışmasın: "Kemer (Antalya)" */
  function birimAdi(duzey, kayit) {
    return kayit.name + (duzey === 'ilce' ? ' (' + O.iller.get(kayit.il).name + ')' : '');
  }

  function birimTuru(duzey, kayit) {
    return duzey === 'ilce' ? O.iller.get(kayit.il).name + ' ilçesi'
      : duzey === 'il' ? 'İl' : 'Seçim çevresi · ' + O.cevreler['2026'].get(kayit.code).milletvekili + ' milletvekili (2026 düzeni)';
  }

  /** Tablo hücresi için renk kutusu ve kısa parti adı; parti yoksa "Başa baş" */
  function parti(p) {
    var s = dugum('span', null, 'parti');
    if (p) s.appendChild(dugum('i')).style.background = p.renk;
    s.appendChild(document.createTextNode(p ? p.ad.replace(' Partisi', '') : 'Başa baş'));
    return s;
  }

  /** 12 -> "12’si", 0 -> "hiçbiri" */
  function iyelik(n) {
    var birler = ['', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u'];
    var onlar = ['', 'u', 'si', 'u', 'ı', 'si', 'ı', 'i', 'i', 'ı'];
    return !n ? 'hiçbiri' : O.sayi(n) + '’' + (birler[n % 10] || onlar[n / 10 % 10] || 'ü');
  }

  function dugmeler(kap, alan, islev) {
    kap.addEventListener('click', function (e) { if (e.target.dataset[alan]) islev(e.target.dataset[alan]); });
  }

  /**
   * Satırları seçilebilen tablo. Fareyle tıklanır; klavyede yukarı/aşağı ile gezilir, Enter ile seçilir.
   *   var t = Ornek.tablo(tableOgesi, function (kod) { … });
   *   t.yaz(basliklar, [{ kod, hucreler: [metin | Node] }], ilkSayiSutunu)
   *   t.sec(kod)
   */
  function tablo(kap, secildi) {
    var bas = kap.appendChild(dugum('thead')), govde = kap.appendChild(dugum('tbody')), kutu = kap.parentNode;

    function odakla(tr) {
      govde.querySelectorAll('[tabindex="0"]').forEach(function (s) { s.tabIndex = -1; });
      if (tr) tr.tabIndex = 0;
    }

    govde.addEventListener('click', function (e) {
      var tr = e.target.closest('tr');
      if (tr) { odakla(tr); secildi(tr.dataset.kod); }
    });
    govde.addEventListener('keydown', function (e) {
      var tr = e.target.closest('tr');
      var komsu = e.key === 'ArrowDown' ? tr.nextElementSibling : e.key === 'ArrowUp' ? tr.previousElementSibling : null;
      if (komsu) { odakla(komsu); komsu.focus(); }
      if (e.key === 'Enter' || e.key === ' ') secildi(tr.dataset.kod);
      if (/^(Arrow(Up|Down)|Enter| )$/.test(e.key)) e.preventDefault();
    });

    return {
      yaz: function (basliklar, satirlar, ilkSayi) {
        function sinif(i) { return i >= ilkSayi ? 'sayi' : null; }
        var tr = dugum('tr');
        basliklar.forEach(function (b, i) { tr.appendChild(dugum('th', b, sinif(i))).scope = 'col'; });
        bas.replaceChildren(tr);
        govde.replaceChildren.apply(govde, satirlar.map(function (s) {
          var tr = dugum('tr');
          tr.dataset.kod = s.kod;
          tr.tabIndex = -1;
          s.hucreler.forEach(function (h, i) { tr.appendChild(dugum('td', null, sinif(i))).append(h); });
          return tr;
        }));
        kutu.scrollTop = 0;
        odakla(govde.firstChild);
      },
      sec: function (kod) {
        var eski = govde.querySelector('[aria-current]'), yeni = kod && govde.querySelector('[data-kod="' + kod + '"]');
        if (eski) eski.removeAttribute('aria-current');
        if (!yeni) return;
        yeni.setAttribute('aria-current', 'true');
        odakla(yeni);
        // Yalnızca tablonun kutusu kayar, sayfa yerinde kalır
        var ust = yeni.offsetTop - bas.offsetHeight, alt = yeni.offsetTop + yeni.offsetHeight - kutu.clientHeight;
        if (kutu.scrollTop > ust) kutu.scrollTop = ust;
        else if (kutu.scrollTop < alt) kutu.scrollTop = alt;
      }
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('kod-goster').textContent = document.getElementById('kod').textContent.trim();
  });

  global.Ornek = {
    COGUL: { il: 'il', cevre: 'seçim çevresi', ilce: 'ilçe' },
    seviye: seviye, birimAdi: birimAdi, birimTuru: birimTuru, parti: parti, iyelik: iyelik,
    dugmeler: dugmeler, tablo: tablo
  };
})(window);
