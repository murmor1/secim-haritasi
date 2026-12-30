# Örnek veriler

> Buradaki bütün partiler, adaylar, oylar, seçmen ve sandık sayıları **uydurmadır**; hiçbir gerçek seçimin sonucu değildir. Tarihler de uydurmadır.

`node araclar/ornek-uret.js` dört dosyayı birden üretir. Her dosyada 973 ilçenin sonucu vardır; il, seçim çevresi, bölge ve ülke toplamları sayfada hesaplanır.

| Dosya | Değişken | İçerik | Tohum |
|---|---|---|---|
| `ornek-secim.js` | `SecimVerileri.ornek` | Beş partili seçim; ana panel ve örneklerin çoğu | 47 |
| `ornek-onceki.js` | `SecimVerileri.onceki` | Aynı partilerle bir önceki seçim; `karsilastirma.html` | 48 |
| `ornek-iki-aday.js` | `SecimVerileri.ikiAday` | “Aday A” ve “Aday B” arasında oylama; `iki-aday.html` | 49 |
| `ornek-dagilim.js` | `SecimVerileri.dagilim` | Aynı partiler, birbirinden uzak oranlar ve iki uydurma ittifak; `milletvekili-dagilimi.html` | 50 |

- **Önceki seçim**, `ornek-secim.js` oranlarından geriye gidilerek üretilir: her partiye ülke, il ve ilçe düzeyinde küçük rastgele kaymalar verilir. Bu yüzden iki seçim birbirine benzer ama aynı değildir. Seçmen sayısı biraz daha azdır.
- **İki adaylı oylamada** adayların partilerle bağı yoktur; güçlü oldukları yerler ayrıca rastgele seçilir. Seçmen ve sandık sayıları `ornek-secim.js` ile aynıdır.
- **Dağılım verisinde** Nefrit Partisi ülke genelinde %7’nin altındadır (%6,6); eşiğin etkisi böyle görünür. Seçmen, sandık ve geçerli oy sayıları `ornek-secim.js` ile aynıdır. `ittifaklar` alanını yalnızca bu sayfa kullanır.
- `benzetim.js` veri değildir: sonuçları sandıklar açılıyormuş gibi parça parça gösterir.
