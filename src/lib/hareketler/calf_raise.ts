// Ayakta calf raise: ayak parmak kokunden doner, topuk blogun altina iner ve tam yukari kalkar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, cikar, dondur, qAci, topla } from '../vektor';
import { bacakKirisi, ciftAyak, ciftEl, cubuk, kutu, omuz } from './ortak';

const BLOK_Y = 0.16;
const AYAK_X = 0.1;

export const calfRaise: HareketAnimasyonu = {
  id: 'calf_raise',
  anahtarPozlar: { bot: { a: -0.42 }, top: { a: 0.8 } },
  ayakSabit: false,
  poz(p, d) {
    const a = p['a'] ?? 0;
    const ayakAci: V3 = [a, 0.08, 0];
    // Parmak koku blogun uzerinde sabit; ayak bilegi onun cevresinde doner.
    const kok: V3 = [AYAK_X + 0.015, BLOK_Y + d.ball_l[1], 0.08];
    const bilek = cikar(kok, dondur(qAci(ayakAci), cikar(d.ball_l, d.foot_l)));
    const kalcaYerel = cikar(d.thigh_l, d.pelvis);
    const kiris = bacakKirisi(d, 0.1);
    const kalcaZ = 0.03;
    const dx = bilek[0] - kalcaYerel[0];
    const dz = bilek[2] - kalcaZ;
    const legen: V3 = [
      0,
      bilek[1] + Math.sqrt(kiris * kiris - dx * dx - dz * dz) - kalcaYerel[1],
      kalcaZ - kalcaYerel[2],
    ];
    const g = {
      legen,
      legenAci: [0.03, 0, 0] as V3,
      govdeAci: [0.03, 0, 0] as V3,
      basAci: [0, 0, 0] as V3,
      kurek: { yuk: 0, geri: 0.05 },
    };
    const o = omuz(g, d);
    const poz: Poz = {
      ...g,
      el: ciftEl(kavra(d, o, topla(o, [0.05, 0.03, 0.26]), [-1, 0, 0.1], [0.3, -1, -0.1])),
      ayak: ciftAyak({ bilek, aci: ayakAci, diz: [0.08, 0, 1], parmakAci: [0, 0.08, 0] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const o = c.eklem.upperarm_l;
    const y = o[1] + 0.1;
    const parcalar = [
      kutu([0, BLOK_Y / 2, 0.16], [0.6, BLOK_Y, 0.26]),
      kutu([0, 1.05, 0.62], [0.5, 2.1, 0.08], 'metal'),
    ];
    for (const s of [-1, 1]) {
      const el = s === 1 ? c.avuc.l : c.avuc.r;
      parcalar.push(
        cubuk([s * 0.125, y, o[2] - 0.1], [s * 0.125, y + 0.015, o[2] + 0.17], 0.045, 'ped'),
        cubuk([s * 0.125, y + 0.015, o[2] + 0.17], [s * 0.125, y + 0.02, 0.6], 0.018),
        cubuk([s * 0.125, el[1], el[2]], [el[0] + s * 0.08, el[1], el[2]], 0.014),
        cubuk([s * 0.125, el[1], el[2]], [s * 0.125, y + 0.02, el[2]], 0.014),
      );
    }
    return parcalar;
  },
  kamera: { hedef: [0, 1, 0.1], uzaklik: 4 },
  baslangic:
    'Ayak parmak kökleri blokta, topuklar blok hizasının altına tam inmiş: baldır gerili. Dizler düze yakın ama kilitli değil, gövde dik.',
  bitis:
    'Parmak ucunda tam yükselmiş, baldır sıkılı. Ağırlık başparmak tarafında, ayak bileği dışa kaçmamış.',
};
