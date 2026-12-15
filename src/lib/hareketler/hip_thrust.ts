// Hip thrust: kurek kemikleri sehpa kenarinda sabit pivot, ayaklar yerde sabit, bar kalca kivriminda.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri, kavra, legenNoktasi } from '../iskelet';
import { type V3, birim, cikar, dondur, qAci, topla } from '../vektor';
import { ara, ayakY, ciftAyak, ciftEl, omuz } from './ortak';

const SEHPA_Y = 0.42;
const SEHPA_Z = -0.32;
/** Sirtin sehpaya degdigi nokta, spine_03'e gore (kurek kemigi hizasi, sirt yuzeyi). */
const TEMAS_YEREL: V3 = [0, 0.12, -0.11];
const AYAK_X = 0.17;
const BURUN = 0.15;
const TUTUS_X = 0.32;

function govdeAcisi(t: number): number {
  return ara(-Math.PI / 2 + 0.55, -Math.PI / 2 + 0.04, t);
}

function legenBul(t: number, d: Parameters<HareketAnimasyonu['poz']>[1]) {
  const a = govdeAcisi(t);
  const parca = {
    legen: [0, 0, 0] as V3,
    legenAci: [a - 0.12 * t, 0, 0] as V3,
    govdeAci: [a, 0, 0] as V3,
    basAci: [0.3 + 0.3 * t, 0, 0] as V3,
    kurek: { yuk: -0.1, geri: 0.08 },
  };
  const temas0 = govdeNoktasi(govdeZinciri(parca, d), parca, TEMAS_YEREL);
  const legen = cikar([0, SEHPA_Y, SEHPA_Z], temas0);
  return { ...parca, legen };
}

export const hipThrust: HareketAnimasyonu = {
  id: 'hip_thrust',
  anahtarPozlar: { bot: { t: 0 }, top: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const y0 = ayakY(d);
    const parca = legenBul(t, d);
    // Ayak yeri: tepede baldir dikey, uyluk yatay olacak noktada (her fazda sabit).
    const tepe = legenBul(1, d);
    const uyluk = Math.hypot(...(cikar(d.thigh_l, d.calf_l) as [number, number, number]));
    const ayakZ = tepe.legen[2] + uyluk;
    const bar = legenNoktasi(parca, [0, 0.0, 0.17]);
    const q = qAci(parca.govdeAci);
    const yerel = (v: V3) => dondur(q, v);

    const poz: Poz = {
      ...parca,
      el: ciftEl(
        kavra(
          d,
          omuz(parca, d),
          topla(bar, [TUTUS_X, 0, 0]),
          [-1, 0, 0],
          birim(yerel([1, 0, -0.7])),
          0.15,
        ),
      ),
      ayak: ciftAyak({
        bilek: [AYAK_X, y0, ayakZ],
        aci: [0, BURUN, 0],
        diz: [0.25, 1, 0.2],
      }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const merkez: V3 = [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
    const yon = birim(cikar(c.avuc.l, c.avuc.r));
    return [
      {
        tur: 'kutu',
        merkez: [0, SEHPA_Y / 2, SEHPA_Z - 0.2],
        boyut: [1.2, SEHPA_Y, 0.4],
        aci: [0, 0, 0],
        renk: 'ped',
      },
      { tur: 'bar', merkez, yon, boy: 2.2, plaka: 0.225 },
      { tur: 'silindir', merkez, yon, boy: 0.4, yaricap: 0.045, renk: 'ped' },
    ];
  },
  iz(c) {
    return [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
  },
  kamera: { hedef: [0, 0.5, 0.02], uzaklik: 2.9, genis: 0.92 },
  baslangic:
    'Kürek kemiklerinin alt kenarı sehpada, kalça yere yakın. Bar kalın pedle kalça kıvrımında (midede değil), ayaklar kalça genişliğinde, çene göğse yakın.',
  bitis:
    'Omuz, kalça ve diz düz bir çizgide; baldırlar dik, dizler 90°. Kalça sıkılı, bel çukurlaşmamış, çene göğüste, kaburgalar aşağıda.',
};
