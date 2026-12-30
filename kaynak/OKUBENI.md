# Seçim çevresi kaynakları

`secim-cevreleri.json` seçim çevrelerinin düzenlenebilir aslıdır. `veri/secim-cevreleri-2023.js` ve `veri/secim-cevreleri-2026.js` bundan üretilir; o iki dosyayı elle değiştirmeyin.

> **Uyarı:** İlçe listeleri ve milletvekili sayıları resmî belgelerin sayfa görüntülerinden **elle aktarıldı**. Kullanmadan önce resmî metinle karşılaştırın; fark varsa resmî metin esastır.

| JSON alanı | Düzen | Dayanak |
|---|---|---|
| `cevreler` | 14 Mayıs 2023 seçiminde kullanılan: 87 çevre, 600 milletvekili | [YSK Karar 71, Resmî Gazete 3.3.2023, sayı 32121](https://www.resmigazete.gov.tr/eskiler/2023/03/20230303-6.pdf) |
| `gelecek_secim_cevreleri` | YSK'nın 27.2.2026 tarihli kararındaki düzen: 87 çevre, 600 milletvekili | [YSK Karar 2026/109](https://www.ysk.gov.tr/doc/karar/dosya/58015403/2026-109.pdf), Resmî Gazete 3.3.2026, sayı 33185 |

Erişim tarihi: 30.12.2026. Bu tarihten sonraki ya da gözden kaçmış bir karar düzeni değiştirmiş olabilir.

İki düzenin ilçe farkı: Güdül, Ankara 2. bölgeden 3. bölgeye geçti. Ayrıca 13 ilin milletvekili sayısı değişti.

## Alanlar

- `kod`: bölünmeyen ilde plaka (`"1"`), bölünen ilde `plaka-bölge` (`"34-1"`)
- `il`: plaka; `ad`: görünen ad; `milletvekili`: çevrenin çıkaracağı milletvekili sayısı
- `ilceler`: harita kütüphanesinin ilçe kodları; bölünmeyen ilde `null`

## Düzeltme

1. `secim-cevreleri.json` dosyasını düzeltin.
2. `node araclar/cevre-uret.js` çalıştırın (Node.js yeterli). Betik bir ilçe iki kez geçerse ya da hiçbir çevrede yoksa durur; çevre ve milletvekili toplamlarını yazar.
