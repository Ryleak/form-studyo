// Egimli yuruyus: basan ayak bantla geri kayar, kalkan ayak onune gecer; kollar caprazinda salinir.
import type { HareketAnimasyonu } from '../hareket';
import { type AyakHedefi, type Dinlenme, type Poz } from '../iskelet';
import { type V3, aynala } from '../vektor';
import { ara, ayakY, burundaAyak, cubuk, kolYon, kutu, omuz } from './ortak';

/** Yuzde 8 egim. */
const EGIM = Math.atan(0.08);
const TUR = 2 * Math.PI;
const BASMA = 0.6;
const ON = 0.27;
const ARKA = -0.3;
const BANT_Y = 0.16;
const bantY = (z: number): number => BANT_Y + z * Math.tan(EGIM);
const yumusak = (x: number): number => x * x * (3 - 2 * x);
const ara01 = (x: number, a: number, b: number): number =>
  yumusak(Math.min(Math.max((x - a) / (b - a), 0), 1));

function ayak(d: Dinlenme, s: 1 | -1, a: number): AyakHedefi {
  const f = (((a / TUR) % 1) + 1) % 1;
  const diz: V3 = [s * 0.06, 0, 1];
  const x = s * 0.085;
  if (f < BASMA) {
    const z = ara(ON, ARKA, f / BASMA);
    const topuk = ara01(f, 0.36, BASMA);
    const basis = 0.22 * (1 - ara01(f, 0, 0.09));
    if (basis > 0.001)
      return { bilek: [x, bantY(z) + ayakY(d) + 0.01 * basis, z], aci: [-EGIM - basis, 0, 0], diz };
    return burundaAyak(d, { x, z, aci: 0.62 * topuk, diz, yer: bantY(z), egim: -EGIM });
  }
  // Havada: burundan kalkisin biraktigi yerden yeni basisa.
  const k = (f - BASMA) / (1 - BASMA);
  const son = burundaAyak(d, { x, z: ARKA, aci: 0.62, diz, yer: bantY(ARKA), egim: -EGIM }).bilek;
  const ilk: V3 = [x, bantY(ON) + ayakY(d), ON];
  const e = yumusak(k) * 0.6 + k * 0.4;
  return {
    bilek: [
      x,
      ara(son[1], ilk[1], e) + 0.06 * Math.sin(Math.PI * k) * (1 - 0.35 * k),
      ara(son[2], ilk[2], e),
    ],
    aci: [ara(0.62 - EGIM, -0.22 - EGIM, yumusak(Math.min(k * 1.25, 1))), 0, 0],
    diz,
  };
}

export const egimliYuruyus: HareketAnimasyonu = {
  id: 'egimli_yuruyus',
  // Dort adim nefes al, dort adim ver.
  anahtarPozlar: { bas: { a: 0 }, orta: { a: 2 * TUR }, son: { a: 4 * TUR } },
  dongu: true,
  ayakSabit: false,
  poz(p, d) {
    const a = p['a'] ?? 0;
    const g = {
      legen: [0.012 * Math.sin(a), BANT_Y + 0.869 - 0.02 * Math.cos(2 * a), -0.02] as V3,
      legenAci: [0.06, -0.08 * Math.cos(a), 0] as V3,
      govdeAci: [0.1, 0.07 * Math.cos(a), 0] as V3,
      basAci: [-0.06, -0.07 * Math.cos(a), 0] as V3,
      kurek: { yuk: -0.05, geri: 0.04 },
    };
    // Sol ayak ondeyken (a = 0) sol kol arkadadir.
    const kol = (faz: number, o: V3) => {
      const s = -0.06 - 0.34 * Math.cos(faz);
      return kolYon(
        d,
        o,
        [0.16, -Math.cos(s), Math.sin(s)],
        [0.02, -Math.cos(s + 0.5), Math.sin(s + 0.5)],
        [-0.25, 0.3, 1],
        [0.2, 0, -1],
      );
    };
    const sag = kol(a + Math.PI, aynala(omuz(g, d, 'r')));
    const poz: Poz = {
      ...g,
      el: {
        l: kol(a, omuz(g, d)),
        r: {
          bilek: aynala(sag.bilek),
          parmak: aynala(sag.parmak),
          basparmak: aynala(sag.basparmak),
          dirsek: aynala(sag.dirsek),
        },
      },
      ayak: { l: ayak(d, 1, a), r: ayak(d, -1, a + Math.PI) },
      kavrama: 0.45,
    };
    return poz;
  },
  ekipman: () => [
    kutu([0, BANT_Y - 0.035, 0], [0.52, 0.07, 1.5], 'ped', [-EGIM, 0, 0]),
    ...[1, -1].flatMap((s) => [
      kutu([s * 0.31, BANT_Y - 0.02, 0], [0.08, 0.09, 1.6], 'metal', [-EGIM, 0, 0]),
      cubuk([s * 0.34, 0.2, 0.68], [s * 0.34, 1.2, 0.78], 0.022),
      cubuk([s * 0.34, 1.12, 0.76], [s * 0.34, 1.08, 0.42], 0.018),
    ]),
    kutu([0, 1.24, 0.79], [0.68, 0.16, 0.05], 'metal', [-0.45, 0, 0]),
  ],
  kamera: { hedef: [0, 0.9, 0.05], uzaklik: 3.6, genis: 0.85 },
  baslangic:
    'Bandın ortasında dik dur, gövde ayak bileğinden hafif önde. Kollar serbest; tutamağa asılma.',
  bitis:
    'Topuk önce basar, ayak tabanı bantla geri gider, burun iter. Karşı kol önde. Konuşabildiğin ama şarkı söyleyemediğin tempo doğru tempodur.',
};
