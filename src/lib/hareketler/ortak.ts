// Hareket dosyalarinin ortak yardimcilari.
import {
  type AyakHedefi,
  type Dinlenme,
  type ElHedefi,
  type Poz,
  type Taraf,
  ayakAynala,
  elAynala,
  govdeZinciri,
} from '../iskelet';
import { type V3, aradeger } from '../vektor';

/** Ayak bileginin yerden yuksekligi: ayak tabani yere basar. */
export const ayakY = (d: Dinlenme): number => d.foot_l[1];

export const ciftEl = (sol: ElHedefi): Record<Taraf, ElHedefi> => ({ l: sol, r: elAynala(sol) });
export const ciftAyak = (sol: AyakHedefi): Record<Taraf, AyakHedefi> => ({
  l: sol,
  r: ayakAynala(sol),
});

/** Govde parcalarinin bilinen pozdaki omuz (upperarm) konumu. */
export function omuz(
  poz: Pick<Poz, 'legen' | 'legenAci' | 'govdeAci' | 'basAci' | 'kurek'>,
  d: Dinlenme,
  t: Taraf = 'l',
): V3 {
  const z = govdeZinciri(poz, d);
  return z.nokta[t === 'l' ? 'upperarm_l' : 'upperarm_r'] as V3;
}

/** Diz bukulme acisina gore kalca ile ayak bilegi arasi mesafe. */
export function bacakKirisi(d: Dinlenme, dizBukulme: number): number {
  const l1 = Math.hypot(
    ...(d.thigh_l.map((v, i) => v - (d.calf_l[i] as number)) as [number, number, number]),
  );
  const l2 = Math.hypot(
    ...(d.calf_l.map((v, i) => v - (d.foot_l[i] as number)) as [number, number, number]),
  );
  return Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(dizBukulme));
}

export const ara = aradeger;

/** Iki sabit noktayi verilen orana gore karistirir. */
export const nokta3 = (a: V3, b: V3, t: number): V3 => [
  aradeger(a[0], b[0], t),
  aradeger(a[1], b[1], t),
  aradeger(a[2], b[2], t),
];
