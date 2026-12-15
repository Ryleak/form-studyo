// 30 derece incline dambil press: govde sehpada sabit, dirsekler ~45 derece, dambillar gogus yanina iner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, birim, carp, dondur, qAci, topla, uzaklik } from '../vektor';
import { ara, ayakY, ciftAyak, ciftEl, nokta3, omuz } from './ortak';

const EGIM = -Math.PI / 3; // govde dikeyden 60 derece geride = sehpa 30 derece
const OTURAK_Y = 0.46;
/** Alt pozda ust kolun yonu: yana, ayaga dogru ve asagi. */
const DIRSEK_YON: V3 = [0.68, -0.56, 0.34];
/** Bilekten sapa uzaklik. */
const EL_PAYI = 0.06;

const GOVDE = {
  legen: [0, OTURAK_Y + 0.1, 0.02] as V3,
  legenAci: [EGIM * 0.8, 0, 0] as V3,
  govdeAci: [EGIM, 0, 0] as V3,
  basAci: [0.15, 0, 0] as V3,
  kurek: { yuk: -0.04, geri: 0.2 },
};

export const inclinePress: HareketAnimasyonu = {
  id: 'incline_press',
  anahtarPozlar: { top: { t: 0 }, bot: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const y0 = ayakY(d);
    const ustKol = uzaklik(d.upperarm_l, d.lowerarm_l);
    const onKol = uzaklik(d.lowerarm_l, d.hand_l);
    const o = omuz(GOVDE, d);
    // Ustte: dambil omuz ekleminin tam ustunde, dirsek kilitlenmeden hemen once.
    const ust = topla(o, [-0.04, (ustKol + onKol) * 0.97 + EL_PAYI, 0.03]);
    // Altta: dirsek govdeye ~45 derece ve sehpanin biraz altinda, on kol dikey.
    const dirsek = topla(o, carp(birim(DIRSEK_YON), ustKol));
    const alt = topla(dirsek, [-0.02, onKol + EL_PAYI, 0.02]);

    // Dambillar yay cizer: asagi inerken once yana acilir, on kol dikeye yakin kalir.
    const sap = nokta3(ust, alt, t);
    const yay: V3 = [ara(ust[0], alt[0], Math.sin((t * Math.PI) / 2)), sap[1], sap[2]];

    const poz: Poz = {
      ...GOVDE,
      el: ciftEl(kavra(d, o, yay, [-1, 0, 0.18], birim(nokta3([1, 0, 0.5], DIRSEK_YON, t)))),
      ayak: ciftAyak({ bilek: [0.26, y0, 0.52], aci: [0, 0.25, 0], diz: [0.45, 0.6, 1] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const q = qAci(GOVDE.govdeAci);
    const sirt = topla(c.eklem.spine_03, dondur(q, [0, 0.05, -0.17]));
    return [
      {
        tur: 'kutu',
        merkez: [0, OTURAK_Y - 0.04, 0.0],
        boyut: [0.34, 0.08, 0.38],
        aci: [0, 0, 0],
        renk: 'ped',
      },
      { tur: 'kutu', merkez: sirt, boyut: [0.32, 0.85, 0.07], aci: GOVDE.govdeAci, renk: 'ped' },
      {
        tur: 'kutu',
        merkez: [0, (OTURAK_Y - 0.08) / 2, -0.05],
        boyut: [0.08, OTURAK_Y - 0.08, 0.5],
        aci: [0, 0, 0],
        renk: 'metal',
      },
      { tur: 'dambil', merkez: c.avuc.l, yon: c.elEksen.l },
      { tur: 'dambil', merkez: c.avuc.r, yon: c.elEksen.r },
    ];
  },
  kamera: { hedef: [0, 0.75, 0], uzaklik: 3.1 },
  baslangic:
    '30° sehpaya yaslan, kürek kemiklerini geriye-aşağı kilitle, ayaklar yerde geniş. Dambıllar omuz hizasının hafif içinde, kollar göğsün üstünde düz.',
  bitis:
    'Dambıllar göğüs yanında, dirsekler gövdeye ~45° (tam yana açık değil), ön kollar dik. Göğüs en gergin noktada, kürekler hâlâ sehpaya kilitli.',
};
