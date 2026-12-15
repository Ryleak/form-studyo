// Lat pulldown: oturarak, bar ustte kollar tam acik; dirsekler yanlardan kalcaya, bar ust gogse.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri, kavra } from '../iskelet';
import { type V3, birim, cikar } from '../vektor';
import { ara, ayakY, ciftAyak, ciftEl, nokta3, omuz } from './ortak';

const OTURAK_Y = 0.46;
const TUTUS_X = 0.4;
const MAKARA: V3 = [0, 2.3, 0.12];
const KOLON_Z = 0.62;
const DIZ_PEDI: V3 = [0, 0.69, 0.33];

function govde(t: number) {
  const a = ara(-0.1, -0.3, t);
  return {
    legen: [0, OTURAK_Y + 0.1, -0.06] as V3,
    legenAci: [a * 0.6, 0, 0] as V3,
    govdeAci: [a, 0, 0] as V3,
    basAci: [ara(0.05, -0.12, t), 0, 0] as V3,
    kurek: { yuk: ara(0.3, -0.1, t), geri: ara(-0.08, 0.24, t) },
  };
}

export const latPulldown: HareketAnimasyonu = {
  id: 'lat_pulldown',
  anahtarPozlar: { up: { t: 0 }, down: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const y0 = ayakY(d);
    const g = govde(t);
    const kolBoy =
      Math.hypot(...(cikar(d.upperarm_l, d.lowerarm_l) as [number, number, number])) +
      Math.hypot(...(cikar(d.lowerarm_l, d.hand_l) as [number, number, number]));
    // Ustte: bar, kollar neredeyse duz uzanacak yukseklikte
    const g0 = govde(0);
    const o0 = omuz(g0, d);
    const dx = TUTUS_X - o0[0];
    const dz = 0.06;
    const ustBilekY = o0[1] + Math.sqrt((kolBoy * 0.985) ** 2 - dx * dx - dz * dz);
    const ustBar: V3 = [0, ustBilekY + 0.06, o0[2] + dz];
    // Altta: bar ust gogse degiyor
    const altBar = govdeNoktasi(govdeZinciri(g, d), g, [0, 0.2, 0.19]);
    const bar = nokta3(ustBar, altBar, t);

    const poz: Poz = {
      ...g,
      el: ciftEl(
        kavra(
          d,
          omuz(g, d),
          [TUTUS_X, bar[1], bar[2]],
          [-1, 0, 0],
          birim(nokta3([1, 0.15, -0.25], [0.55, -1, -0.45], t)),
          0.05,
        ),
      ),
      ayak: ciftAyak({ bilek: [0.17, y0, 0.47], aci: [0, 0.12, 0], diz: [0.2, 1, 0.6] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const merkez: V3 = [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2 + 0.01,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
    return [
      {
        tur: 'kutu',
        merkez: [0, OTURAK_Y - 0.04, -0.06],
        boyut: [0.44, 0.08, 0.42],
        aci: [0, 0, 0],
        renk: 'ped',
      },
      {
        tur: 'kutu',
        merkez: [0, (OTURAK_Y - 0.08) / 2, -0.06],
        boyut: [0.08, OTURAK_Y - 0.08, 0.08],
        aci: [0, 0, 0],
        renk: 'metal',
      },
      {
        tur: 'kutu',
        merkez: [0, 1.2, KOLON_Z],
        boyut: [0.14, 2.4, 0.14],
        aci: [0, 0, 0],
        renk: 'metal',
      },
      {
        tur: 'kutu',
        merkez: [0, 2.36, (KOLON_Z + MAKARA[2]) / 2],
        boyut: [0.09, 0.09, KOLON_Z - MAKARA[2] + 0.1],
        aci: [0, 0, 0],
        renk: 'metal',
      },
      {
        tur: 'kutu',
        merkez: [0, DIZ_PEDI[1], (DIZ_PEDI[2] + KOLON_Z) / 2],
        boyut: [0.05, 0.05, KOLON_Z - DIZ_PEDI[2]],
        aci: [0, 0, 0],
        renk: 'metal',
      },
      { tur: 'silindir', merkez: DIZ_PEDI, yon: [1, 0, 0], boy: 0.5, yaricap: 0.06, renk: 'ped' },
      { tur: 'kablo', bas: merkez, son: MAKARA },
      { tur: 'bar', merkez, yon: birim(cikar(c.avuc.l, c.avuc.r)), boy: 1.15, plaka: 0 },
    ];
  },
  iz(c) {
    return [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
  },
  kamera: { hedef: [0, 1.1, 0.05], uzaklik: 3.3 },
  baslangic:
    'Uyluklar pedin altında sabit, ayaklar yerde. Bar geniş tutuşla yukarıda, kollar tam açık, kürekler yukarı kalkmış: kanatlar uzun boyda gerili.',
  bitis:
    'Göğüs hafif yukarı, gövde 15–20° geride. Bar üst göğüste (enseye değil), dirsekler yanlardan aşağıda, kürekler aşağı ve geriye sıkışmış.',
};
