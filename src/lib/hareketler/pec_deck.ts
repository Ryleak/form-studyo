// Pec deck: dirsek acisi sabit, kol omuzdan yay cizerek onde birlesir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, ayakY, ciftAyak, ciftEl, cubuk, kolYon, kutu, omuz, oturak } from './ortak';

const OTURAK_Y = 0.46;
const MIL: V3 = [0.2, 1.75, -0.12];

export const pecDeck: HareketAnimasyonu = {
  id: 'pec_deck',
  anahtarPozlar: { open: { t: 0 }, close: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0, OTURAK_Y + 0.1, -0.02] as V3,
      legenAci: [-0.05, 0, 0] as V3,
      govdeAci: [-0.05, 0, 0] as V3,
      basAci: [0.03, 0, 0] as V3,
      kurek: { yuk: -0.04, geri: ara(0.26, -0.14, t) },
    };
    const a = ara(-0.16, 1.5, t);
    const kirik = ara(0.35, 0.55, t);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          [Math.cos(a), -0.14, Math.sin(a)],
          [Math.cos(a + kirik), 0, Math.sin(a + kirik)],
          [0, 1, 0],
          [0.6, -0.6, -0.5],
        ),
      ),
      ayak: ciftAyak({ bilek: [0.18, ayakY(d), 0.4], aci: [0, 0.2, 0], diz: [0.25, 1, 0.7] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const parcalar = [
      ...oturak(OTURAK_Y, 0.02, { n: [0, OTURAK_Y + 0.42, -0.18], aci: -0.05 }),
      kutu([0, 0.95, -0.36], [0.12, 1.9, 0.12], 'metal'),
      kutu([0, MIL[1] + 0.05, -0.24], [0.5, 0.07, 0.3], 'metal'),
    ];
    for (const s of [1, -1]) {
      const el = s === 1 ? c.avuc.l : c.avuc.r;
      const mil: V3 = [s * MIL[0], MIL[1], MIL[2]];
      parcalar.push(
        cubuk(mil, [el[0], MIL[1], el[2]], 0.018),
        cubuk([el[0], MIL[1], el[2]], [el[0], el[1] - 0.09, el[2]], 0.015),
      );
    }
    return parcalar;
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 0.95, 0.05], uzaklik: 3.5, genis: 0.85 },
  baslangic:
    'Sırt yaslı, göğüs yukarıda, kürekler arkada. Kollar omuz hizasının biraz altında yanda, dirsekler hafif kırık: göğüs tam gerili.',
  bitis:
    'Eller göğsün önünde birleşmiş, göğüs sıkılı. Dirsek açısı başlangıçtakiyle neredeyse aynı, omuz kulağa kalkmamış.',
};
