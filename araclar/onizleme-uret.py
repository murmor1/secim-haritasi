#!/usr/bin/env python3
"""Galerideki önizleme resimlerini üretir -> ornekler/gorseller/*.webp

  pip install playwright
  python3 araclar/onizleme-uret.py [chrome-yolu] [ad ...]

Her sayfayı ekransız Chrome'da aynı boyda açar, aşağıdaki durumuna getirir, harita ve panel
bölümünün resmini çeker. Resmin üstüne "Örnek veri" şeridi eklenir: resim sayfadan ayrı
paylaşılsa da uydurma veri gösterdiği anlaşılır.
chrome-yolu verilmezse bilgisayarda kurulu Chrome kullanılır. Ad verilirse yalnızca o resimler üretilir.
"""
import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parent.parent
HEDEF = KOK / 'ornekler' / 'gorseller'
EN, BOY, SERIT = 800, 500, 40              # resim ve üstündeki şerit (piksel)
KALITE = 0.82

# ad: (sayfa, resmi çekilen öğe, pencere eni ve boyu, tıklanacaklar); pencere resimde küçülür
SAYFALAR = {
    'ana-panel': ('index.html', 'main', 1200, 900, []),
    'tek-il': ('ornekler/tek-il.html#il=35', 'main', 1200, 900, ['tr[data-kod="35-bornova"]']),
    'gosterge': ('ornekler/gosterge.html', 'main', 1200, 900, []),
    'yakin-yarislar': ('ornekler/yakin-yarislar.html', 'main', 1200, 900, []),
    'karsilastirma': ('ornekler/karsilastirma.html', 'main', 1200, 900, []),
    'bolgeler': ('ornekler/bolgeler.html', 'main', 1200, 900, []),
    'iki-aday': ('ornekler/iki-aday.html', 'main', 1200, 900, []),
    'yayin-ekrani': ('ornekler/yayin-ekrani.html', '.sahne-govde', 1200, 790, ['#duraklat'] + ['#sonraki'] * 3),
    'gomme-karti': ('ornekler/gomme-karti.html', 'main', 860, 900, []),
    'milletvekili-dagilimi': ('ornekler/milletvekili-dagilimi.html', 'main', 1200, 900, []),
    'kutu-haritasi': ('ornekler/kutu-haritasi.html', 'main', 1200, 900, []),
}

# Şeridi ve sayfa resmini tuvalde birleştirip WebP yapar
BIRLESTIR = '''async ({ resim, en, boy, serit, kalite }) => {
  const r = new Image();
  r.src = 'data:image/png;base64,' + resim;
  await r.decode();
  const t = Object.assign(document.createElement('canvas'), { width: en, height: boy }), c = t.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, en, boy);
  c.drawImage(r, 0, serit);
  c.fillStyle = '#ffe9a8';
  c.fillRect(0, 0, en, serit);
  c.fillStyle = '#1b1f23';
  c.font = '600 22px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('Örnek veri — gerçek seçim sonucu değildir', en / 2, serit / 2 + 1);
  return t.toDataURL('image/webp', kalite).split(',')[1];
}'''


def main():
    HEDEF.mkdir(exist_ok=True)
    adlar = [a for a in sys.argv[1:] if a in SAYFALAR]
    yol = [a for a in sys.argv[1:] if a not in SAYFALAR]
    secenek = {'executable_path': yol[0]} if yol else {'channel': 'chrome'}
    secilen = {a: SAYFALAR[a] for a in adlar} or SAYFALAR
    with sync_playwright() as p:
        tarayici = p.chromium.launch(**secenek)
        toplam = 0
        for ad, (adres, oge, en, boy, tiklanacak) in secilen.items():
            sayfa = tarayici.new_page(viewport={'width': en, 'height': boy}, device_scale_factor=EN / en,
                                      reduced_motion='reduce', locale='tr-TR')
            sayfa.goto((KOK / adres.split('#')[0]).as_uri() + ('#' + adres.split('#')[1] if '#' in adres else ''))
            sayfa.add_style_tag(content='.uyari { position: static !important }')   # şerit ayrıca eklenir
            for secici in tiklanacak:
                sayfa.click(secici)
            sayfa.mouse.move(0, 0)
            sayfa.wait_for_timeout(800)
            ust, alt = sayfa.evaluate('''s => {
              const k = document.querySelector(s).getBoundingClientRect();
              return [k.top + scrollY, s === 'main' ? k.bottom + scrollY + 10 : innerHeight];
            }''', oge)
            resim = sayfa.screenshot(full_page=True, clip={
                'x': 0, 'y': round(ust), 'width': en, 'height': min(alt - ust, (BOY - SERIT) * en / EN)})
            webp = base64.b64decode(sayfa.evaluate(BIRLESTIR, {
                'resim': base64.b64encode(resim).decode(), 'en': EN, 'boy': BOY, 'serit': SERIT, 'kalite': KALITE}))
            (HEDEF / (ad + '.webp')).write_bytes(webp)
            toplam += len(webp)
            print(f'{ad}.webp  {len(webp) / 1024:.0f} KB')
            sayfa.close()
        tarayici.close()
        print(f'{len(secilen)} resim, toplam {toplam / 1024:.0f} KB')


if __name__ == '__main__':
    main()
