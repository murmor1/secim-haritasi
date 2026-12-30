# Seçim Haritası

Seçim sonuçlarını Türkiye haritası üzerinde gösteren panel: il, seçim çevresi ve ilçe düzeyinde önde olan partiyi, oy oranlarını, katılımı ve açılan sandık oranını gösterir; veri geldikçe yenilenir.
Düz HTML, CSS ve JavaScript'tir: derleme, sunucu ya da başka kütüphane istemez.

**Canlı demo:** [murmor1.github.io/secim-haritasi](https://murmor1.github.io/secim-haritasi/) — demo uydurma örnek veri gösterir.

> **Depodaki bütün sonuçlar örnek veridir; gerçek seçim sonucu değildir.** Partiler, oylar, seçmen ve sandık sayıları uydurmadır. Panel tarafsızdır: gerçek parti, aday ya da sonuç içermez.

Harita, [turkiye-haritasi](https://github.com/murmor1/turkiye-haritasi) kütüphanesiyle çizilir; kopyası bu deponun içindedir.

## Çalıştırma

Depoyu indirip `index.html` dosyasına çift tıklayın. Bir web sitesine koymak için klasörü olduğu gibi kopyalamak yeterlidir (alt klasörde de çalışır).

## Neler var

- **Düzeyler:** il (81), seçim çevresi (87), ilçe (973). Renk önde olan partiyi, koyuluk farkı gösterir. Sonuç gelmemiş yerler taralıdır.
- **Ayrıntı:** Haritadan ya da listeden seçilen yerin parti oyları, katılımı ve sandık durumu; seçim yoksa Türkiye geneli. “İlçelere in” ile ilin ya da çevrenin ilçelerine inilir.
- **Çevre düzeni:** 2023 (YSK Karar 71) ve 2026 (YSK Karar 2026/109). Düzen değişince aynı ilçe sonuçları yeni çevrelere göre yeniden toplanır; milletvekili sayıları da değişir.
- **Sayım benzetimi:** Uydurma veriyi sandıklar açılıyormuş gibi yaklaşık 30 saniyede gösterir.

**Kapsam dışı:** Milletvekili dağılımı hesaplanmaz (D'Hondt, baraj, ittifak yok). Çevrenin milletvekili sayısı yalnızca bilgi olarak yazar.

## Örnekler

Yalnızca görüntüleme içindir; veri ve harita değiştirilemez. Hepsi: [murmor1.github.io/secim-haritasi/ornekler](https://murmor1.github.io/secim-haritasi/ornekler/)

- [Tek il seçim paneli](https://murmor1.github.io/secim-haritasi/ornekler/tek-il.html): bir ilin ilçeleri, il toplamı ve ilçe tablosu. İl adreste seçilebilir: `tek-il.html#il=34`
- [Gösterge seçici](https://murmor1.github.io/secim-haritasi/ornekler/gosterge.html): önde olan parti, katılım, açılan sandık ya da bir partinin oy oranı
- [Yakın yarışlar](https://murmor1.github.io/secim-haritasi/ornekler/yakin-yarislar.html): farkın seçilen eşiğin altında kaldığı yerler
- [İki seçim karşılaştırması](https://murmor1.github.io/secim-haritasi/ornekler/karsilastirma.html): önceki ve şimdiki seçim yan yana, el değiştiren yerler, bir partinin oy oranı değişimi
- [Bölge özetleri](https://murmor1.github.io/secim-haritasi/ornekler/bolgeler.html): yedi coğrafi bölgenin toplamları; bölgeye tıklayınca illeri
- [İki adaylı oylama](https://murmor1.github.io/secim-haritasi/ornekler/iki-aday.html): ortası %50 olan iki yönlü renk ölçeği, en yakın ve en farklı yerler
- [Yayın ekranı](https://murmor1.github.io/secim-haritasi/ornekler/yayin-ekrani.html): kendiliğinden ilerleyen, büyük yazılı tam ekran sunum
- [Habere gömülen küçük kart](https://murmor1.github.io/secim-haritasi/ornekler/gomme-karti.html): tek bir yerin kartı ve `<iframe>` kodu. Yer adreste seçilir: `gomme-karti.html#il=35`, `#cevre=34-1`, `#ilce=35-bornova`; `&kart=1` yalnızca kartı gösterir

Her sayfa çalışan kodunu altında gösterir. İndirilen kopyada `ornekler/index.html` dosyasına çift tıklayın.

## Kendi verinizi gösterme

### Dosyadan

Sonuç dosyası, veriyi global bir değişkene yazan düz bir betiktir; böylece `file://` ile de açılır:

```js
(window.SecimVerileri = window.SecimVerileri || {}).benim = { secim: { … }, partiler: [ … ], sonuclar: { … } };
```

`index.html` sonundaki örnek veri satırlarının yerine kendinizinkini koyun:

```html
<script src="benim-verim.js"></script>
<script>SecimPaneli.yukle(SecimVerileri.benim);</script>
```

`ornek-veri/benzetim.js` satırını kaldırınca sayım düğmeleri de gizli kalır.

### Canlı

Panel veri çekmez; veriyi sayfanız alır ve panele verir. Her çağrı sonuçların **tamamını** yeniler; ekrandaki görünüm ve seçim korunur, önde olanın değiştiği yerler yanıp söner:

```js
setInterval(function () {
  fetch('/sonuclar.json').then(function (y) { return y.json(); }).then(SecimPaneli.yukle);
}, 30000);
```

Örnekteki `/sonuclar.json` sizin sunucunuzun adresidir. Bu yöntem sayfanın `http(s)` üzerinden açılmasını ister.

## Veri biçimi

```js
{
  secim: { ad: 'Örnek Genel Seçim', tarih: '2030-01-06', duzen: '2026', ornek: true },
  partiler: [ { kod: 'OPL', ad: 'Opal Partisi', renk: '#2aa4a7' }, … ],
  sonuclar: {
    ilce:  { '34-kadikoy': { oylar: { OPL: 1200, … }, gecerli: 4100, oyKullanan: 4180, secmen: 5000, acilanSandik: 14, toplamSandik: 60 }, … },
    cevre: { '34-1': { … }, '1': { … } },
    il:    { '34': { … } }
  }
}
```

**secim**

| Alan | Anlamı |
|---|---|
| `ad`, `tarih` | Başlıkta görünür; tarih `YYYY-AA-GG` |
| `duzen` | `'2023'` ya da `'2026'`: sayfa bu düzenle açılır; `cevre` sonuçları bu düzene göredir |
| `ornek` | “Örnek veri” uyarısı yalnızca `ornek: false` yazılırsa kalkar. Gerçek veri göstermiyorsanız kaldırmayın |

**Birim sonucu**

| Alan | Anlamı |
|---|---|
| `oylar` | Parti koduna göre oy sayısı |
| `gecerli` | Geçerli oy; oranların paydası. Yoksa oyların toplamı. Toplamdan büyükse kalan “Diğer” olarak yazılır |
| `oyKullanan` | Sandığa giden seçmen (isteğe bağlı); katılım = `oyKullanan / secmen`. Yoksa `gecerli / secmen` |
| `secmen` | **Açılan sandıklardaki** kayıtlı seçmen. Bütün seçmeni verirseniz sayım sürerken katılım düşük görünür |
| `acilanSandik`, `toplamSandik` | Sandık sayıları |

- **Düzeyler:** Yalnızca `ilce` vermek yeterlidir; il ve seçim çevresi sonuçları ilçelerden toplanır. `il` ya da `cevre` verirseniz o düzeyde sizin sayılarınız kullanılır. İlçe sonucu olmadan seçilen düzen `duzen` alanından farklıysa çevre haritası boş (taralı) kalır.
- **Türkiye geneli** illerin toplamıdır. Yurt dışı ve gümrük oyları için ayrı bir alan yoktur.
- **Kodlar:** il = plaka (`'6'`), ilçe = `'6-cankaya'` (bkz. [kütüphane belgesi](https://github.com/murmor1/turkiye-haritasi#kodlar)), seçim çevresi = bölünmeyen ilde plaka, bölünende `'6-1'`. Bilinmeyen il ve çevre kodları haritada görünmez ama Türkiye toplamına girer.
- **Panelin hesapladıkları:** önde olan parti, oran, birinci ile ikinci arasındaki puan farkı, katılım, açılan sandık oranı. Eşitlikte önde olan yoktur, yer gri boyanır.
- **Parti renkleri:** Rengin farka göre açılan tonları da ayırt edilebilmelidir; birbirine yakın renkler seçmeyin.

### Betikten kullanma

| Çağrı | Ne yapar |
|---|---|
| `SecimPaneli.yukle(veri)` | Sonuçları gösterir; hatalı veride hata fırlatır, ekrandaki kalır |
| `SecimPaneli.hesapla(duzey, kod)` | Birimin hesaplanmış sonucu; düzey `'il'`, `'cevre'`, `'ilce'` ya da `'ulke'`. Oy yoksa `null` |
| `SecimPaneli.veri()` | Son yüklenen veri |
| `SecimPaneli.durum()` | `{duzey, duzen, icinde, secili}` |
| `SecimPaneli.harita` | Kütüphanenin harita nesnesi |

## Seçim çevreleri

Çevre listeleri ve milletvekili sayıları YSK kararlarından aktarıldı ve 30.12.2026 tarihinde resmî metinle yeniden karşılaştırıldı. Resmî metin esastır; gerçek bir seçimde kullanmadan önce YSK'nın daha yeni bir kararı olup olmadığına bakın. Kaynaklar ve düzeltme yolu: [kaynak/OKUBENI.md](kaynak/OKUBENI.md).

**Denetim:** İki düzen de ayrı, ikinci bir kontrolde resmî PDF'lerden yeniden okunup karşılaştırıldı; fark bulunmadı. Ayrıntı ve kalan çekinceler: [kaynak/OKUBENI.md](kaynak/OKUBENI.md#denetim).

## Dosyalar

| Yol | İçerik |
|---|---|
| `index.html`, `panel.js`, `panel.css` | Panel |
| `secim-ortak.js` | Panelin ve örneklerin ortak hesabı, sayı biçimleri ve harita ayarları |
| `ornekler/` | Örnek sayfalar; `gorseller/` galerinin önizleme resimleri |
| `kutuphane/` | turkiye-haritasi 0.3.0 (yayımlanmamış `v0.3` dalı, kayıt `f84eeb9`); küçültülmüş hali de yanındadır |
| `veri/` | Harita sınırları (değiştirilmemiş kopya) ve seçim çevreleri (`araclar/cevre-uret.js` üretir) |
| `kaynak/` | Seçim çevrelerinin düzenlenebilir aslı |
| `ornek-veri/` | Uydurma sonuçlar ve sayım benzetimi ([açıklama](ornek-veri/OKUBENI.md)) |
| `araclar/` | `cevre-uret.js`, `ornek-uret.js`, `onizleme-uret.py`; `grup-uret.js` kütüphaneden kopyadır |

Üretilen dosyaları yenilemek için (yalnızca Node.js ister):

```
node araclar/cevre-uret.js
node araclar/ornek-uret.js        # sonuna sayı yazarsanız başka uydurma seçimler üretir
```

Galerinin önizleme resimleri (yalnızca bunun için Python, Playwright ve Chrome gerekir; sayfaları çalıştırmak için gerekmez):

```
pip install playwright
python3 araclar/onizleme-uret.py
```

## Bilinen sınırlar

- Yalnızca Chrome'da (ekransız kipte) denendi; Firefox, Safari, Edge ve gerçek telefonlarda denenmedi.
- Dar ekranda haritadaki adlar sığmadığı için görünmez; küçük birimleri “Birim” listesinden seçin.
- Harita klavyeyle gezilemez; “Birim” listesi aynı işi görür.
- Harita sınırları sadeleştirilmiştir; ölçüm ya da resmî işlem için uygun değildir.

## Lisans

Kod MIT lisanslıdır ([LICENSE](LICENSE)). Harita verisi ve ondan üretilen dosyalar MIT kapsamında değildir; atıf satırlarının gösterilmesi gerekir: [LISANS-ATIF.md](LISANS-ATIF.md).
