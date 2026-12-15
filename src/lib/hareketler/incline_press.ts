// 30 derece incline dambil press: govde sehpada sabit, dirsekler ~45 derece, dambillar gogus yanina iner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri } from '../iskelet';
import { type V3, birim, cikar, dondur, qAci, topla } from '../vektor';
import { ayakY, ciftAyak, ciftEl, nokta3, omuz } from './ortak';

const EGIM = -Math.PI / 3; // govde dikeyden 60 derece geride = sehpa 30 derece
const OTURAK_Y = 0.46;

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
    const q = qAci(GOVDE.govdeAci);
    const yerel = (v: V3) => dondur(q, v);
    const kolBoy =
      Math.hypot(...(cikar(d.upperarm_l, d.lowerarm_l) as [number, number, number])) +
      Math.hypot(...(cikar(d.lowerarm_l, d.hand_l) as [number, number, number]));
    const o = omuz(GOVDE, d);
    // Ustte: kollar govdeye dik, dambillar omuz hizasinin biraz icinde
    const ust = topla(topla(o, yerel([-0.05, -0.06, 0])), yerel([0, 0, kolBoy * 0.95]));
    // Altta: dambil gogus yaninda, gogus hizasinda
    const z = govdeZinciri(GOVDE, d);
    const alt = govdeNoktasi(z, GOVDE, [0.3, 0.03, 0.1]);
    const bilek = nokta3(ust, alt, t);

    const poz: Poz = {
      ...GOVDE,
      el: ciftEl({
        bilek,
        parmak: birim(yerel([0, -0.35, 1])),
        basparmak: birim(yerel([-1, 0.25, 0])),
        dirsek: birim(nokta3(yerel([1, -0.4, -0.3]), yerel([0.55, -1, -0.9]), t)),
      }),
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
  kamera: { hedef: [0, 0.85, 0.15], uzaklik: 2.9 },
  baslangic:
    '30° sehpaya yaslan, kürek kemiklerini geriye-aşağı kilitle, ayaklar yerde geniş. Dambıllar omuz hizasının hafif içinde, kollar göğsün üstünde düz.',
  bitis:
    'Dambıllar göğüs yanında, dirsekler gövdeye ~45° (tam yana açık değil), ön kollar dik. Göğüs en gergin noktada, kürekler hâlâ sehpaya kilitli.',
};
