// Hip abduction ve ters yonu (adduction): dizler pedi disa ya da ice iter; ayak kolla birlikte doner.
import type { HareketAnimasyonu } from '../hareket';
import { type Cozum, type Dinlenme, type Poz, kavra } from '../iskelet';
import { type V3 } from '../vektor';
import { bacakYon, ciftAyak, ciftEl, cubuk, kalca, kutu, omuz, oturak } from './ortak';

const OTURAK_Y = 0.5;
const ONDE = {
  legen: [0, OTURAK_Y + 0.1, -0.12] as V3,
  legenAci: [0.2, 0, 0] as V3,
  govdeAci: [0.34, 0, 0] as V3,
  basAci: [-0.2, 0, 0] as V3,
  kurek: { yuk: -0.06, geri: 0.1 },
};
/** Ice sikistirmada sirt sirtliga dayali. */
const DAYALI = {
  ...ONDE,
  legenAci: [-0.1, 0, 0] as V3,
  govdeAci: [-0.04, 0, 0] as V3,
  basAci: [0.04, 0, 0] as V3,
};
/** Kalcanin yaninda: bacak acilinca uyluk ele carpmaz. */
const TUTAMAC: V3 = [0.31, OTURAK_Y + 0.05, -0.14];

const oturusPozu = (govde: typeof ONDE, d: Dinlenme, a: number): Poz => ({
  ...govde,
  el: ciftEl(kavra(d, omuz(govde, d), TUTAMAC, [0, 0.1, 1], [0.6, 0, -1])),
  ayak: ciftAyak(
    bacakYon(
      d,
      kalca(govde, d),
      [Math.sin(a), -0.04, Math.cos(a)],
      [Math.sin(a) * 0.12, -1, 0.06],
      [0, a, 0],
    ),
  ),
  kavrama: 1,
});

/** `yan` 1: ped dizin dis yaninda, -1: ic yaninda; uyluga paralel. */
function makine(c: Cozum, yan: 1 | -1, sirtlikZ: number) {
  const parcalar = [...oturak(OTURAK_Y, -0.1, { n: [0, OTURAK_Y + 0.42, sirtlikZ], aci: -0.1 })];
  for (const s of [1, -1]) {
    const t = s === 1 ? 'l' : 'r';
    const diz = c.eklem[`calf_${t}`];
    const kok = c.eklem[`thigh_${t}`];
    const ayak = c.eklem[`foot_${t}`];
    const a = Math.atan2(diz[0] - kok[0], diz[2] - kok[2]);
    const ped: V3 = [
      diz[0] + yan * s * Math.cos(a) * 0.1 - Math.sin(a) * 0.07,
      diz[1] + 0.01,
      diz[2] - yan * s * Math.sin(a) * 0.1 - Math.cos(a) * 0.07,
    ];
    parcalar.push(
      kutu(ped, [0.05, 0.14, 0.24], 'ped', [0, a, 0]),
      cubuk([ped[0], ped[1] - 0.05, ped[2]], [ped[0], ayak[1] - 0.04, ayak[2]], 0.016),
      kutu([ayak[0], ayak[1] - 0.085, ayak[2] + 0.04], [0.13, 0.03, 0.26], 'metal', [0, a, 0]),
      cubuk([s * TUTAMAC[0], TUTAMAC[1], -0.23], [s * TUTAMAC[0], TUTAMAC[1], -0.06], 0.014),
      cubuk([s * 0.16, OTURAK_Y - 0.04, -0.23], [s * TUTAMAC[0], TUTAMAC[1], -0.23], 0.014),
    );
  }
  return parcalar;
}

export const hipAbduction: HareketAnimasyonu = {
  id: 'hip_abduction',
  anahtarPozlar: { closed: { a: 0.12 }, wide: { a: 0.72 } },
  ayakSabit: false,
  poz: (p, d) => oturusPozu(ONDE, d, p['a'] ?? 0),
  ekipman: (c) => makine(c, 1, -0.38),
  kamera: { hedef: [0, 0.75, 0.1], uzaklik: 3.2, genis: 0.75 },
  baslangic:
    'Gövde 20° kadar önde, sırt düz. Dizler birbirine yakın, pedler dizin dış yanında. Ayaklar basamakta.',
  bitis:
    'Dizler dışa açılmış, yan kalça sıkılı. Kalça koltuktan kalkmamış, gövde geriye yaslanmamış.',
};

export const hipAdduction: HareketAnimasyonu = {
  id: 'hip_abduction/ice',
  anahtarPozlar: { wide: { a: 0.68 }, closed: { a: 0.13 } },
  ayakSabit: false,
  poz: (p, d) => oturusPozu(DAYALI, d, p['a'] ?? 0),
  ekipman: (c) => makine(c, -1, -0.29),
  kamera: { hedef: [0, 0.75, 0.1], uzaklik: 3.2, genis: 0.75 },
  baslangic:
    'Sırt ve kalça koltuğa dayalı, pedler dizin iç yanında. Bacaklar iç uylukta hafif gerilme duyacağın kadar açık, ağrı yok.',
  bitis:
    'Pedler ortada neredeyse birleşmiş, iç bacak sıkılı. Sırt koltukta, omuzlar gevşek, kalça kaymamış.',
};
