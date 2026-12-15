// Hareket dosyalarinin ortak yardimcilari.
import {
  type AyakHedefi,
  type Cozum,
  type Dinlenme,
  type ElHedefi,
  type Poz,
  type Taraf,
  ayakAynala,
  elAynala,
  govdeZinciri,
  kavra,
} from '../iskelet';
import type { EkipmanParcasi } from '../hareket';
import {
  type V3,
  aradeger,
  aynala,
  birim,
  carp,
  cikar,
  dikBilesen,
  dondur,
  qEksen,
  topla,
  uzaklik,
} from '../vektor';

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

/** Yan duzlemde yon: 0 = asagi, pozitif = one dogru (radyan). */
export const yanYon = (a: number): V3 => [0, -Math.cos(a), Math.sin(a)];

type GovdeParca = Pick<Poz, 'legen' | 'legenAci' | 'govdeAci' | 'basAci' | 'kurek'>;

export const kalca = (g: GovdeParca, d: Dinlenme, t: Taraf = 'l'): V3 =>
  govdeZinciri(g, d).nokta[t === 'l' ? 'thigh_l' : 'thigh_r'] as V3;

/** Legen yeri: sol omuzun yukseklik ve ileri-geri konumu verilen noktada olsun. */
export function omuzdanLegen(g: Omit<GovdeParca, 'legen'>, d: Dinlenme, y: number, z: number): V3 {
  const o = omuz({ ...g, legen: [0, 0, 0] }, d);
  return [0, y - o[1], z - o[2]];
}

/** Bacagi uyluk ve baldir yonuyle kurar: makinede ya da asili duran bacak. */
export function bacakYon(
  d: Dinlenme,
  kalcaN: V3,
  uyluk: V3,
  baldir: V3,
  aci: V3,
  parmakAci?: V3,
): AyakHedefi {
  const u = birim(uyluk);
  const b = birim(baldir);
  const bilek = topla(
    topla(kalcaN, carp(u, uzaklik(d.thigh_l, d.calf_l))),
    carp(b, uzaklik(d.calf_l, d.foot_l)),
  );
  // Diz, kalca-bilek dogrusunun uyluk tarafindadir; bacak duzken one bakar.
  const on = dikBilesen(u, birim(cikar(bilek, kalcaN)));
  return {
    bilek,
    aci,
    diz: topla(on, carp(dikBilesen([0, 0.6, 1], u), 0.03)),
    ...(parmakAci && { parmakAci }),
  };
}

/**
 * Sol kolu ust kol ve on kol yonuyle kurar: dirsegin sabit kaldigi hareketler.
 * `kutup` kol duzken dirsegin bakacagi yondur.
 */
export function kolYon(
  d: Dinlenme,
  omuzN: V3,
  ustKol: V3,
  onKol: V3,
  basparmak: V3,
  kutup: V3,
  geri = 0,
): ElHedefi {
  const u = birim(ustKol);
  const f = birim(onKol);
  const bilek = topla(
    topla(omuzN, carp(u, uzaklik(d.upperarm_l, d.lowerarm_l))),
    carp(f, uzaklik(d.lowerarm_l, d.hand_l)),
  );
  const eksen = birim(dikBilesen(basparmak, f));
  return {
    bilek,
    parmak: dondur(qEksen(eksen, geri), f),
    basparmak: eksen,
    dirsek: topla(dikBilesen(u, birim(cikar(bilek, omuzN))), carp(birim(kutup), 0.03)),
  };
}

/** `kavra`nin sag el karsiligi. */
export const kavraSag = (
  d: Dinlenme,
  omuzN: V3,
  sap: V3,
  sapYonu: V3,
  dirsek: V3,
  geri?: number,
): ElHedefi =>
  elAynala(kavra(d, aynala(omuzN), aynala(sap), aynala(sapYonu), aynala(dirsek), geri));

/** Iki nokta arasinda cubuk. */
export const cubuk = (
  a: V3,
  b: V3,
  yaricap: number,
  renk: 'ped' | 'metal' = 'metal',
): EkipmanParcasi => ({
  tur: 'silindir',
  merkez: nokta3(a, b, 0.5),
  yon: birim(cikar(b, a)),
  boy: Math.max(uzaklik(a, b), 0.001),
  yaricap,
  renk,
});

export const kutu = (
  merkez: V3,
  boyut: V3,
  renk: 'ped' | 'metal' = 'ped',
  aci: V3 = [0, 0, 0],
): EkipmanParcasi => ({ tur: 'kutu', merkez, boyut, aci, renk });

/** Oturak, ayagi ve istenirse sirtligi. `sirt` govde acisi, `sirtN` sirtin degdigi nokta. */
export function oturak(y: number, z: number, sirt?: { n: V3; aci: number }): EkipmanParcasi[] {
  const p = [
    kutu([0, y - 0.04, z], [0.36, 0.08, 0.4]),
    kutu([0, (y - 0.08) / 2, z - 0.08], [0.09, y - 0.08, 0.16], 'metal'),
  ];
  if (sirt) p.push(kutu(sirt.n, [0.3, 0.72, 0.07], 'ped', [sirt.aci, 0, 0]));
  return p;
}

/** Halat: iki elden dugume, dugumden makaraya. */
export function halat(sol: V3, sag: V3, makara: V3, pay = 0.17): EkipmanParcasi[] {
  const orta = nokta3(sol, sag, 0.5);
  const dugum = topla(orta, carp(birim(cikar(makara, orta)), pay));
  return [
    cubuk(sol, dugum, 0.011, 'ped'),
    cubuk(sag, dugum, 0.011, 'ped'),
    { tur: 'kablo', bas: dugum, son: makara },
  ];
}

/** Kablo istasyonu diregi ve makarasi. */
export const istasyon = (makara: V3, z: number): EkipmanParcasi[] => [
  kutu([0, 1.15, z], [0.14, 2.3, 0.14], 'metal'),
  cubuk(makara, [0, makara[1], z], 0.02),
];

/** Ayakta durus: ayaklar yerde, kalca ayak bileginin `kalcaZ` kadar onunde ya da gerisinde. */
export function ayakta(
  d: Dinlenme,
  o: {
    x: number;
    diz: number;
    legenAci: number;
    govdeAci: number;
    basAci?: number;
    kalcaZ?: number;
    kurek?: Poz['kurek'];
  },
): GovdeParca & { ayak: Record<Taraf, AyakHedefi> } {
  const bilek: V3 = [o.x, ayakY(d), -0.03];
  const g = {
    legen: [0, 0, 0] as V3,
    legenAci: [o.legenAci, 0, 0] as V3,
    govdeAci: [o.govdeAci, 0, 0] as V3,
    basAci: [o.basAci ?? 0, 0, 0] as V3,
    kurek: o.kurek ?? { yuk: -0.04, geri: 0.08 },
  };
  const yerel = kalca(g, d);
  const kz = o.kalcaZ ?? 0;
  const dx = bilek[0] - yerel[0];
  const dz = bilek[2] - kz;
  const kiris = bacakKirisi(d, o.diz);
  g.legen = [0, bilek[1] + Math.sqrt(kiris * kiris - dx * dx - dz * dz) - yerel[1], kz - yerel[2]];
  return { ...g, ayak: ciftAyak({ bilek, aci: [0, 0.15, 0], diz: [0.15, 0, 1] }) };
}

/** Iki elde birer dambil; sap elin icindeki eksende durur. */
export const dambillar = (c: Cozum): EkipmanParcasi[] => [
  { tur: 'dambil', merkez: c.avuc.l, yon: c.elEksen.l },
  { tur: 'dambil', merkez: c.avuc.r, yon: c.elEksen.r },
];

/** Minder: ust yuzu yerden 2.4 cm. */
export const MINDER_Y = 0.024;
export const minder = (z: number, boy: number, en = 0.7, x = 0): EkipmanParcasi =>
  kutu([x, MINDER_Y / 2, z], [en, MINDER_Y, boy]);

/** Topugu kalkmis ayak: ayak onu yerde `z`de kalir, bilek onun cevresinde doner. */
export function burundaAyak(
  d: Dinlenme,
  o: { x: number; z: number; aci: number; diz: V3; yer?: number; egim?: number },
): AyakHedefi {
  const fark = cikar(d.ball_l, d.foot_l);
  const egim = o.egim ?? 0;
  const duz: V3 = [o.x, (o.yer ?? 0) + d.foot_l[1], o.z];
  const kok = topla(duz, dondur(qEksen([1, 0, 0], egim), fark));
  return {
    bilek: cikar(kok, dondur(qEksen([1, 0, 0], egim + o.aci), fark)),
    aci: [egim + o.aci, 0, 0],
    diz: o.diz,
    parmakAci: [egim, 0, 0],
  };
}

/** Yere ya da duvara duz dayanan acik el. */
export const acikEl = (bilek: V3, parmak: V3, basparmak: V3, dirsek: V3): ElHedefi => ({
  bilek,
  parmak,
  basparmak,
  dirsek,
});
export const ACIK_ELLER = { kavrama: 0, kavramaEl: { l: 0, r: 0 } } as const;
