// Sol yan icin yazilan hareketten sag yani uretir.
import type { EkipmanParcasi, HareketAnimasyonu } from '../hareket';
import { cozumAynala, pozAynala } from '../iskelet';
import { type V3, aynala } from '../vektor';

const aci = (v: V3): V3 => [v[0], -v[1], -v[2]];

function parcaAynala(e: EkipmanParcasi): EkipmanParcasi {
  if (e.tur === 'kablo') return { ...e, bas: aynala(e.bas), son: aynala(e.son) };
  if (e.tur === 'kutu') return { ...e, merkez: aynala(e.merkez), aci: aci(e.aci) };
  return { ...e, merkez: aynala(e.merkez), yon: aynala(e.yon) };
}

export function sagYan(a: HareketAnimasyonu): HareketAnimasyonu {
  const { sagdan, ...kamera } = a.kamera;
  return {
    ...a,
    id: `${a.id}/sag`,
    poz: (p, d) => pozAynala(a.poz(p, d)),
    ekipman: (c, p) => a.ekipman(cozumAynala(c), p).map(parcaAynala),
    kamera: {
      ...kamera,
      hedef: aynala(kamera.hedef),
      ...(!sagdan && { sagdan: true as const }),
    },
  };
}
