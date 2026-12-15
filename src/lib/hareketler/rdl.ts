// Romanian deadlift: dizler hafif kirik sabit, kalca geriye gider, bar bacaga yapisik iner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, ikiKemik, kavra } from '../iskelet';
import { type V3, birim, cikar } from '../vektor';
import { ayakY, bacakKirisi, ciftAyak, ciftEl, omuz } from './ortak';

const AYAK_X = 0.14;
const BURUN = 0.1;
const AYAK_ORTA_Z = 0.05;
const TUTUS_X = 0.235;
/** Legenin ileri gidebilecegi en uc nokta: dik durusta kalca ayak bileginin ustundedir. */
const KALCA_ON_SINIR = 0.02;
const UYLUK_YARICAP = 0.085;
const BALDIR_YARICAP = 0.06;

export const rdl: HareketAnimasyonu = {
  id: 'rdl',
  anahtarPozlar: { top: { g: 0.05, k: 0.24 }, bot: { g: 1.32, k: 0.4 } },
  poz(p, d) {
    const govde = p['g'] ?? 0;
    const dizBuk = p['k'] ?? 0.24;
    const y0 = ayakY(d);
    const kiris = bacakKirisi(d, dizBuk);
    const kalcaYerel = cikar(d.thigh_l, d.pelvis);
    const kolBoy =
      Math.hypot(...(cikar(d.upperarm_l, d.lowerarm_l) as [number, number, number])) +
      Math.hypot(...(cikar(d.lowerarm_l, d.hand_l) as [number, number, number]));

    const ayakSol: V3 = [AYAK_X, y0, 0];
    const govdeParca = {
      legenAci: [govde, 0, 0] as V3,
      govdeAci: [govde * 0.97, 0, 0] as V3,
      basAci: [-govde * 0.3, 0, 0] as V3,
      kurek: { yuk: -0.06, geri: 0.22 },
    };
    // Kalca yuksekligi diz acisindan; legenin ileri-geri yeri bar ayak ortasinda kalacak bicimde.
    let legenZ = 0;
    let legen: V3 = [0, 0.9, 0];
    let bar: V3 = [0, 0.5, AYAK_ORTA_Z];
    for (let i = 0; i < 12; i++) {
      const kalcaZ = legenZ + kalcaYerel[2];
      const dx = AYAK_X - kalcaYerel[0];
      const dz = kalcaZ - ayakSol[2];
      const kalcaY = y0 + Math.sqrt(Math.max(kiris * kiris - dx * dx - dz * dz, 0.01));
      legen = [0, kalcaY - kalcaYerel[1], legenZ];
      const o = omuz({ ...govdeParca, legen }, d);
      const barY = o[1] - kolBoy * 0.96 - 0.05;
      // Barin degdigi bacak yuzeyi
      const kalca: V3 = [kalcaYerel[0], kalcaY, kalcaZ];
      const l1 = Math.hypot(...(cikar(d.thigh_l, d.calf_l) as [number, number, number]));
      const l2 = Math.hypot(...(cikar(d.calf_l, d.foot_l) as [number, number, number]));
      const diz = ikiKemik(kalca, ayakSol, l1, l2, [0, 0, 1]).orta;
      let onYuz: number;
      if (barY > diz[1]) {
        const t = (barY - diz[1]) / Math.max(kalcaY - diz[1], 0.01);
        onYuz = diz[2] + (kalcaZ - diz[2]) * t + UYLUK_YARICAP;
      } else {
        const t = (barY - y0) / Math.max(diz[1] - y0, 0.01);
        onYuz = ayakSol[2] + (diz[2] - ayakSol[2]) * t + BALDIR_YARICAP;
      }
      const barZ = Math.max(AYAK_ORTA_Z, onYuz + 0.015);
      bar = [0, barY, barZ];
      // Omuz barin hemen onunde kalsin; ayakta kalca ayak bileginin onune gecmez.
      legenZ = Math.min(legenZ + 0.6 * (barZ + 0.02 - o[2]), KALCA_ON_SINIR);
    }

    const poz: Poz = {
      ...govdeParca,
      legen,
      el: ciftEl(
        kavra(
          d,
          omuz({ ...govdeParca, legen }, d),
          [TUTUS_X, bar[1], bar[2]],
          [-1, 0, 0],
          birim([0.35, 0, -1]),
          0,
        ),
      ),
      ayak: ciftAyak({ bilek: ayakSol, aci: [0, BURUN, 0], diz: [0.1, 0, 1] }),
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
    return [{ tur: 'bar', merkez, yon: birim(cikar(c.avuc.l, c.avuc.r)), boy: 2.2, plaka: 0.225 }];
  },
  iz(c) {
    return [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
  },
  kamera: { hedef: [0, 0.9, 0], uzaklik: 3.4 },
  baslangic:
    'Dik dur, ayaklar kalça genişliğinde, dizler hafif kırık. Bar uyluğun önünde, kollar düz, kürekler geride, karın 360° kilitli.',
  bitis:
    'Kalça geride, bel dümdüz, gövde yere yakın eğik. Bar bacağa sürtünerek diz altına (esneklik izin verirse kaval ortasına) inmiş; dizler başladığı açıda.',
};
