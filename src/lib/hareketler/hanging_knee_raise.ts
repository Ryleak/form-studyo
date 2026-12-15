// Asili diz cekme: once kalca bukulur, sonra legen yukari kivrilir (asil karin isi).
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, bacakYon, ciftAyak, ciftEl, cubuk, kalca, omuz, omuzdanLegen, yanYon } from './ortak';

const BAR_Y = 2.2;
const TUTUS_X = 0.3;

export const hangingKneeRaise: HareketAnimasyonu = {
  id: 'hanging_knee_raise',
  anahtarPozlar: { hang: { t: 0 }, tuck: { t: 1 } },
  ayakSabit: false,
  poz(p, d) {
    const t = p['t'] ?? 0;
    const aci = {
      legenAci: [ara(0.04, -1.05, t), 0, 0] as V3,
      govdeAci: [ara(0.02, 0.06, t), 0, 0] as V3,
      basAci: [ara(0.02, 0.3, t), 0, 0] as V3,
      kurek: { yuk: 0.2, geri: ara(0, -0.06, t) },
    };
    const g = { ...aci, legen: omuzdanLegen(aci, d, BAR_Y - 0.6, ara(-0.02, -0.15, t)) };
    const poz: Poz = {
      ...g,
      el: ciftEl(kavra(d, omuz(g, d), [TUTUS_X, BAR_Y, 0], [-1, 0, 0], [1, 0.1, 0.1], 0.05)),
      ayak: ciftAyak(
        bacakYon(d, kalca(g, d), yanYon(ara(0.05, 2.62, t)), yanYon(ara(-0.12, 0.2, t)), [
          ara(0.5, 0.15, t),
          0.03,
          0,
        ]),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman() {
    return [
      cubuk([-0.62, BAR_Y, 0], [0.62, BAR_Y, 0], 0.016),
      cubuk([-0.62, 0, 0], [-0.62, BAR_Y, 0], 0.028),
      cubuk([0.62, 0, 0], [0.62, BAR_Y, 0], 0.028),
    ];
  },
  kamera: { hedef: [0, 1.35, 0.05], uzaklik: 4.4 },
  baslangic:
    'Bardan asılı, omuzlar hafif aktif. Bacaklar aşağıda, gövde sallanmıyor, kuyruk sokumu nötr.',
  bitis:
    'Dizler göğse yakın ve kuyruk sokumu öne-yukarı kıvrılmış: bel yuvarlak, karın kısalmış. Yalnız dizi 90° kaldırmak yetmez.',
};
