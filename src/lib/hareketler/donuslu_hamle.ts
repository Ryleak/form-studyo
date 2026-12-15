// Donuslu hamle: on bacagin uzerinde uzun adim, sonra gogus on bacaga dogru doner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3, dondur, qEksen, topla } from '../vektor';
import { ACIK_ELLER, ara, ayakY, burundaAyak, kolYon, omuz } from './ortak';

const ARKA_Z = -0.46;

export const donusluHamle: HareketAnimasyonu = {
  id: 'donuslu_hamle',
  anahtarPozlar: { ayakta: { i: 0, r: 0 }, hamle: { i: 1, r: 0 }, donus: { i: 1, r: 1 } },
  ayakSabit: false,
  poz(p, d) {
    const i = p['i'] ?? 0;
    const r = p['r'] ?? 0;
    const yaw = 0.8 * r;
    const g = {
      legen: [0, ara(0.878, 0.53, i), ara(ARKA_Z + 0.02, 0.0, i)] as V3,
      legenAci: [ara(0.03, 0.1, i), 0, 0] as V3,
      govdeAci: [ara(0.03, 0.12, i), yaw, 0] as V3,
      basAci: [0, 0.15 * r, 0] as V3,
      kurek: { yuk: -0.04, geri: ara(0, 0.06, r) },
    };
    // Kollar gogus hizasinda onde birlesik; donuste on bacak tarafindaki kol arkaya acilir.
    const q = qEksen([0, 1, 0], yaw);
    const yon = (v: V3) => dondur(q, v);
    const acilma = 1.05 * r;
    const solYon = yon([
      ara(-0.12, 0.2, i) + Math.sin(acilma),
      ara(-1, 0.02, i),
      Math.cos(acilma) * ara(0.25, 1, i),
    ]);
    const sagYon = yon([ara(-0.15, -0.02, i), ara(-1, 0.02, i), ara(0.25, 1, i)]);
    const sol = kolYon(
      d,
      omuz(g, d),
      solYon,
      solYon,
      [0, ara(0, 1, i), ara(1, 0, i)],
      [0.3, -1, -0.3],
    );
    const sagAyna = kolYon(
      d,
      [-omuz(g, d, 'r')[0], omuz(g, d, 'r')[1], omuz(g, d, 'r')[2]],
      [-sagYon[0], sagYon[1], sagYon[2]],
      [-sagYon[0], sagYon[1], sagYon[2]],
      [0, ara(0, 1, i), ara(1, 0, i)],
      [0.3, -1, -0.3],
    );
    const x = (v: V3): V3 => [-v[0], v[1], v[2]];
    const poz: Poz = {
      ...g,
      el: {
        l: sol,
        r: {
          bilek: x(sagAyna.bilek),
          parmak: x(sagAyna.parmak),
          basparmak: x(sagAyna.basparmak),
          dirsek: x(sagAyna.dirsek),
        },
      },
      ayak: {
        l: {
          bilek: topla([0.1, ayakY(d), ara(ARKA_Z, 0.4, i)], [0, 0.13 * Math.sin(Math.PI * i), 0]),
          aci: [-0.2 * Math.sin(Math.PI * i), 0.04, 0],
          diz: [0.1, 0.2, 1],
        },
        r: burundaAyak(d, { x: -0.1, z: ARKA_Z, aci: 1.0 * i, diz: [-0.03, -0.4 * i, 1] }),
      },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [],
  kamera: { hedef: [0, 0.75, -0.05], uzaklik: 3.6, genis: 0.9 },
  baslangic: 'Ayaklar kalça genişliğinde, dik dur. Önünde uzun bir adımlık boşluk olsun.',
  bitis:
    'Ön diz ayak bileğinin üstünde, arka diz yere yakın. Göğüs ön bacağa doğru dönmüş, kol arkaya açılmış; kalça öne bakmaya devam ediyor.',
};
