# Seçim Haritası

Seçim sonuçlarını Türkiye haritası üzerinde gösteren panel: il, seçim çevresi ve ilçe düzeyinde önde olan partiyi, oy oranlarını, katılımı ve açılan sandık oranını gösterir; veri geldikçe yenilenir.
Düz HTML, CSS ve JavaScript'tir: derleme, sunucu ya da başka kütüphane istemez.

**Canlı demo:** [murmor1.github.io/secim-haritasi](https://murmor1.github.io/secim-haritasi/) — demo uydurma örnek veri gösterir.

> **Depodaki bütün sonuçlar örnek veridir; gerçek seçim sonucu değildir.** Partiler, oylar, seçmen ve sandık sayıları uydurmadır. Panel tarafsızdır: gerçek parti, aday ya da sonuç içermez.

Harita, [turkiye-haritasi](https://github.com/murmor1/turkiye-haritasi) kütüphanesiyle çizilir; kopyası bu deponun içindedir.

## Örnekler

Bütün resimler uydurma örnek veri gösterir; gerçek seçim sonucu değildir. Resme ya da başlığa tıklayınca canlı sayfa açılır. Hepsi bir arada: [örnek galerisi](https://murmor1.github.io/secim-haritasi/ornekler/)

<table>
<tr>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/"><img src="ornekler/gorseller/ana-panel.webp" width="260" alt="Önizleme: Türkiye haritası, iller önde olan partinin renginde; yanda ülke geneli parti çubukları (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/">Ana panel</a></b><br>İl, seçim çevresi ve ilçe düzeyleri, iki çevre düzeni, ilçelere inme ve sayım benzetimi bir arada.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/tek-il.html"><img src="ornekler/gorseller/tek-il.webp" width="260" alt="Önizleme: İzmir’in ilçeleri haritada, Bornova seçili; yanda ilçenin parti çubukları (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/tek-il.html">Tek il seçim paneli</a></b><br>Bir il seçin: ilçeleri haritada ve tabloda, il toplamı yanda.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/gosterge.html"><img src="ornekler/gorseller/gosterge.webp" width="260" alt="Önizleme: İller katılım oranına göre açıktan koyuya mavi tonlarda (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/gosterge.html">Gösterge seçici</a></b><br>Haritanın neyi göstereceğini seçin: önde olan parti, katılım, açılan sandık ya da bir partinin oy oranı.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/yakin-yarislar.html"><img src="ornekler/gorseller/yakin-yarislar.webp" width="260" alt="Önizleme: Farkın 5 puandan az olduğu seçim çevreleri renkli ve çerçeveli, ötekiler soluk (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/yakin-yarislar.html">Yakın yarışlar</a></b><br>Puan farkı eşiğini kaydırın; farkın eşiğin altında kaldığı yerler öne çıkar.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/karsilastirma.html"><img src="ornekler/gorseller/karsilastirma.webp" width="260" alt="Önizleme: Önceki ve şimdiki seçimin haritaları yan yana; altta önde olanın değiştiği iller (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/karsilastirma.html">İki seçim karşılaştırması</a></b><br>Önceki ve şimdiki seçim yan yana; el değiştiren yerler ve bir partinin oy oranı değişimi.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/bolgeler.html"><img src="ornekler/gorseller/bolgeler.webp" width="260" alt="Önizleme: Yedi bölge önde olan partinin renginde; altta bölge karşılaştırma tablosu (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/bolgeler.html">Bölge özetleri</a></b><br>Yedi coğrafi bölgenin toplamları; bölgeye tıklayınca illeri.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/iki-aday.html"><img src="ornekler/gorseller/iki-aday.webp" width="260" alt="Önizleme: Üstte iki adayın ülke geneli çubuğu, altta iller iki renkli ölçekte (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/iki-aday.html">İki adaylı oylama</a></b><br>İki uydurma aday, ortası %50 olan renk ölçeği, en yakın ve en farklı yerler.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/yayin-ekrani.html"><img src="ornekler/gorseller/yayin-ekrani.webp" width="260" alt="Önizleme: Ege Bölgesi’nin illeri ve büyük yazıyla ilk üç parti (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/yayin-ekrani.html">Yayın ekranı</a></b><br>Büyük yazılı sunum: Türkiye geneli, bölgeler ve bölünen illerin çevreleri 8 saniyede bir değişir.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/gomme-karti.html"><img src="ornekler/gorseller/gomme-karti.webp" width="260" alt="Önizleme: İzmir’in küçük sonuç kartı ve yanında gömme kodu (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/gomme-karti.html">Habere gömülen küçük kart</a></b><br>Tek bir yerin sonucu, haber sayfasına konacak küçük kart ve hazır gömme kodu.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/milletvekili-dagilimi.html"><img src="ornekler/gorseller/milletvekili-dagilimi.webp" width="260" alt="Önizleme: 600 sandalyenin partilere dağılımı yarım dairede; yanda parti tablosu (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/milletvekili-dagilimi.html">Milletvekili dağılımı</a></b><br>Uydurma oylar eşik ve D’Hondt usulüyle sandalyeye dönüşür; her çevrenin hesabı adım adım görünür.</td>
<td width="33%" valign="top"><a href="https://murmor1.github.io/secim-haritasi/ornekler/kutu-haritasi.html"><img src="ornekler/gorseller/kutu-haritasi.webp" width="260" alt="Önizleme: Türkiye, her milletvekili bir kare olacak biçimde 600 kareyle çizilmiş (uydurma örnek veri)."></a><br><b><a href="https://murmor1.github.io/secim-haritasi/ornekler/kutu-haritasi.html">Eşit alanlı kutu haritası</a></b><br>Her seçim çevresi milletvekili sayısı kadar kareyle çizilir; coğrafi haritayla birlikte de görülür.</td>
<td width="33%"></td>
</tr>
</table>

Örnekler yalnızca görüntüleme içindir; veri ve harita değiştirilemez. Her örnek sayfası çalışan kodunu altında gösterir. İndirilen kopyada `ornekler/index.html` dosyasına çift tıklayın.

Sayfalara ilişkin ek ayrıntılar:

- [Tek il seçim paneli](https://murmor1.github.io/secim-haritasi/ornekler/tek-il.html): il adreste seçilebilir: `tek-il.html#il=34`
- [Yayın ekranı](https://murmor1.github.io/secim-haritasi/ornekler/yayin-ekrani.html): kendiliğinden ilerleyen tam ekran sunum
- [Habere gömülen küçük kart](https://murmor1.github.io/secim-haritasi/ornekler/gomme-karti.html): kod `<iframe>` olarak verilir. Yer adreste seçilir: `gomme-karti.html#il=35`, `#cevre=34-1`, `#ilce=35-bornova`; `&kart=1` yalnızca kartı gösterir
- [Milletvekili dağılımı](https://murmor1.github.io/secim-haritasi/ornekler/milletvekili-dagilimi.html): 600 sandalye ve üç senaryo. Adreste seçilebilir: `milletvekili-dagilimi.html#senaryo=ittifak&cevre=35-1`
- [Eşit alanlı kutu haritası](https://murmor1.github.io/secim-haritasi/ornekler/kutu-haritasi.html): birinde seçilen yer ötekinde de seçili görünür (kutu ve coğrafi harita)

## Çalıştırma

Depoyu indirip `index.html` dosyasına çift tıklayın. Bir web sitesine koymak için klasörü olduğu gibi kopyalamak yeterlidir (alt klasörde de çalışır).

## Neler var

- **Düzeyler:** il (81), seçim çevresi (87), ilçe (973). Renk önde olan partiyi, koyuluk farkı gösterir. Sonuç gelmemiş yerler taralıdır.
- **Ayrıntı:** Haritadan ya da listeden seçilen yerin parti oyları, katılımı ve sandık durumu; seçim yoksa Türkiye geneli. “İlçelere in” ile ilin ya da çevrenin ilçelerine inilir.
- **Çevre düzeni:** 2023 (YSK Karar 71) ve 2026 (YSK Karar 2026/109). Düzen değişince aynı ilçe sonuçları yeni çevrelere göre yeniden toplanır; milletvekili sayıları da değişir.
- **Sayım benzetimi:** Uydurma veriyi sandıklar açılıyormuş gibi yaklaşık 30 saniyede gösterir.

**Kapsam dışı:** Panel milletvekili dağılımı hesaplamaz; çevrenin milletvekili sayısı yalnızca bilgi olarak yazar. Dağılım ayrı bir örnektedir: [Milletvekili dağılımı](#milletvekili-dağılımı-örneği-hakkında).

## Milletvekili dağılımı örneği hakkında

Bu örnek yöntemi gösterir; **resmî hesap değildir**. Partiler, ittifaklar ve oylar uydurmadır. Kurallar 30.12.2026 tarihinde denetlendi; kullanmadan önce güncel metne bakın.

- **Eşik:** Ülkedeki geçerli oyların %7'sinden fazlası gerekir; ittifak partilerinde ittifakın toplamına bakılır ([2839 sayılı Kanun](https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=2839&MevzuatTertip=5) m.33).
- **Dağıtım:** Her çevrede partilerin kendi oylarına D'Hondt usulü uygulanır; ittifak blok sayılmaz (2839 m.34; [7393 sayılı Kanun](https://www.resmigazete.gov.tr/eskiler/2022/04/20220406-1.htm)).
- **2018–2022 kuralı** ayrı bir senaryodur: eşik %10, sandalyeler önce ittifaka, sonra partilerine ([7102 sayılı Kanun](https://www.resmigazete.gov.tr/eskiler/2018/03/20180316-28.htm)).
- **Sadeleştirmeler:** Yurt dışı ve gümrük oyu, bağımsız aday ve ittifakın ortak oyları yoktur. Son sandalyede eşitlik olursa kanunun istediği kura yerine toplam oyu çok olan, o da eşitse parti sırasında önce gelen alır; sayfa bunun kullanılıp kullanılmadığını yazar.
- **Sınama:** `node araclar/dagitim-test.js`, hesabı [YSK'nın 136 sayılı Genelgesindeki](https://www.ysk.gov.tr/doc/karar/dosya/82583/2023-224.pdf) örneklerle karşılaştırır (dağıtım: Örnek 4 ve 5; eşik: Örnek 3, yüzdelerden kurulan oylarla).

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
| `secim-dagitim.js` | Eşik ve D'Hondt hesabı; yalnızca örnekler kullanır |
| `ornekler/` | Örnek sayfalar; `gorseller/` galerinin önizleme resimleri |
| `kutuphane/` | turkiye-haritasi 0.3.0 (yayımlanmamış `v0.3` dalı, kayıt `f84eeb9`); küçültülmüş hali de yanındadır |
| `veri/` | Harita sınırları (değiştirilmemiş kopya), seçim çevreleri (`araclar/cevre-uret.js` üretir) ve kutu haritasının yerleşimi (`araclar/kutu-yerlesim.js` üretir) |
| `kaynak/` | Seçim çevrelerinin düzenlenebilir aslı |
| `ornek-veri/` | Uydurma sonuçlar ve sayım benzetimi ([açıklama](ornek-veri/OKUBENI.md)) |
| `araclar/` | `cevre-uret.js`, `kutu-yerlesim.js`, `ornek-uret.js`, `onizleme-uret.py`, `dagitim-test.js`; `grup-uret.js` kütüphaneden kopyadır |

Üretilen dosyaları yenilemek için (yalnızca Node.js ister):

```
node araclar/cevre-uret.js
node araclar/kutu-yerlesim.js     # seçim çevreleri değişirse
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
