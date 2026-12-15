// Yuksek bar back squat: bar ayak ortasinin ustunde dikey iner, kalca diz cizgisinin altina gecer.
import type { EkipmanParcasi, HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri, kavra } from '../iskelet';
import { type V3, birim, cikar, dondur, qAci, topla } from '../vektor';
import { ara, ayakY, bacakKirisi, ciftAyak, ciftEl, omuz } from './ortak';

const AYAK_X = 0.19;
const BURUN = 0.38; // burun disari (~22 derece)
const AYAK_ORTA_Z = 0.045;
/** Barin spine_03'e gore yeri: ust trapez, sirtin hemen ustu. */
const BAR_YEREL: V3 = [0, 0.3, -0.095];
const TUTUS_X = 0.27;

export const deepSquat: HareketAnimasyonu = {
  id: 'deep_squat',
  anahtarPozlar: { top: { d: 0 }, bot: { d: 1 } },
  poz(p, d) {
    const derinlik = p['d'] ?? 0;
    const y0 = ayakY(d);
    const govde = ara(0.1, 0.64, derinlik);
    const kalcaYerel = cikar(d.thigh_l, d.pelvis);
    const kiris = bacakKirisi(d, 0.14);
    let legenZ = 0;
    let legenY = d.pelvis[1];
    let bar0: V3 = [0, 0, 0];
    const taslak = {
      legenAci: [govde, 0, 0] as V3,
      govdeAci: [govde, 0, 0] as V3,
      basAci: [-govde * 0.8, 0, 0] as V3,
      kurek: { yuk: 0.02, geri: 0.16 },
    };
    // Bar ayak ortasinin dikey cizgisinde kalsin: legeni ileri/geri kaydir; ustte bacak neredeyse duz.
    for (let i = 0; i < 3; i++) {
      const dx = AYAK_X - kalcaYerel[0];
      const dz = legenZ + kalcaYerel[2];
      const ustKalcaY = y0 + Math.sqrt(kiris * kiris - dx * dx - dz * dz);
      legenY = ara(ustKalcaY, 0.38, derinlik) - kalcaYerel[1];
      const ara0 = { ...taslak, legen: [0, legenY, 0] as V3 };
      bar0 = govdeNoktasi(govdeZinciri(ara0, d), ara0, BAR_YEREL);
      legenZ = AYAK_ORTA_Z - bar0[2];
    }
    const legen: V3 = [0, legenY, legenZ];
    const govdeQ = qAci(taslak.govdeAci);
    const bar = topla(bar0, [0, 0, legen[2]]);
    const yerel = (v: V3) => dondur(govdeQ, v);

    const poz: Poz = {
      ...taslak,
      legen,
      el: ciftEl(
        kavra(
          d,
          omuz({ ...taslak, legen }, d),
          topla(bar, [TUTUS_X, 0, 0]),
          [-1, 0, 0],
          birim(yerel([0.25, -0.75, -0.8])),
          0.3,
        ),
      ),
      ayak: ciftAyak({
        bilek: [AYAK_X, y0, 0],
        aci: [0, BURUN, 0],
        diz: [Math.sin(BURUN) * 1.1, 0, Math.cos(BURUN)],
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
    const parcalar: EkipmanParcasi[] = [
      { tur: 'bar', merkez, yon: birim(cikar(c.avuc.l, c.avuc.r)), boy: 2.2, plaka: 0.225 },
    ];
    return parcalar;
  },
  iz(c) {
    return [
      (c.avuc.l[0] + c.avuc.r[0]) / 2,
      (c.avuc.l[1] + c.avuc.r[1]) / 2,
      (c.avuc.l[2] + c.avuc.r[2]) / 2,
    ];
  },
  kamera: { hedef: [0, 0.92, 0], uzaklik: 3.4 },
  baslangic:
    'Ayaklar omuz genişliğinde, burunlar hafif dışarı. Bar üst sırtta (trapez), dirsekler aşağı, göğüs dik, bar ayak ortasının tam üstünde.',
  bitis:
    'Kalça diz çizgisinin altında, dizler burun yönünde öne çıkmış, topuklar yerde. Bel düz; gövde öne eğik ama bar hâlâ ayak ortasının üstünde.',
};
