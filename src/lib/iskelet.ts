// Hedef noktalardan iskelet cozumu. Model bagimsizdir: modelin dinlenme pozundaki eklem
// konumlari verilir, her kemik icin "dinlenmeden bu yana donme" ve eklem konumlari dondurulur.
import {
  type Q,
  type V3,
  BIRIM_Q,
  aynala,
  birim,
  capraz,
  carp,
  cerceveFarki,
  cikar,
  dikBilesen,
  dondur,
  enKisaDonus,
  nokta,
  qAci,
  qCarp,
  qEksen,
  qKuresel,
  topla,
  uzaklik,
  uzunluk,
} from './vektor';

export type Taraf = 'l' | 'r';

/** Modelin dinlenme pozunda olculen nokta adlari (oyun motoru iskelet adlari). */
export const DINLENME_NOKTALARI = [
  'pelvis',
  'spine_01',
  'spine_02',
  'spine_03',
  'neck_01',
  'head',
  'clavicle_l',
  'upperarm_l',
  'lowerarm_l',
  'hand_l',
  'middle_01_l',
  'index_01_l',
  'pinky_01_l',
  'clavicle_r',
  'upperarm_r',
  'lowerarm_r',
  'hand_r',
  'middle_01_r',
  'index_01_r',
  'pinky_01_r',
  'thigh_l',
  'calf_l',
  'foot_l',
  'ball_l',
  'thigh_r',
  'calf_r',
  'foot_r',
  'ball_r',
] as const;

export type DinlenmeNoktasi = (typeof DINLENME_NOKTALARI)[number];
export type Dinlenme = Readonly<Record<DinlenmeNoktasi, V3>>;

/** Donmesi cozulen kemikler; sahne bunlari bu sirayla (ebeveynden cocuga) uygular. */
export const COZULEN_KEMIKLER = [
  'pelvis',
  'spine_01',
  'spine_02',
  'spine_03',
  'neck_01',
  'head',
  'clavicle_l',
  'upperarm_l',
  'lowerarm_l',
  'hand_l',
  'clavicle_r',
  'upperarm_r',
  'lowerarm_r',
  'hand_r',
  'thigh_l',
  'calf_l',
  'foot_l',
  'ball_l',
  'thigh_r',
  'calf_r',
  'foot_r',
  'ball_r',
] as const;

export type Kemik = (typeof COZULEN_KEMIKLER)[number];

/**
 * Burulma kemikleri: omuz ve on kol donmesini kol boyunca dagitir. Biri kokte (hic burulmaz),
 * biri ortada (yari) durur; boylece kas yuzeyi bileklik gibi tek yerden bukulmez.
 */
export const BURULMA_KEMIKLERI = [
  'upperarm_twist_01_l',
  'upperarm_twist_02_l',
  'lowerarm_twist_01_l',
  'lowerarm_twist_02_l',
  'upperarm_twist_01_r',
  'upperarm_twist_02_r',
  'lowerarm_twist_01_r',
  'lowerarm_twist_02_r',
] as const;
export type BurulmaKemigi = (typeof BURULMA_KEMIKLERI)[number];

export interface ElHedefi {
  /** Bilek (hand kemigi) konumu. */
  bilek: V3;
  /** Parmaklarin uzandigi yon. */
  parmak: V3;
  /** Bas parmak tarafi (avuc ici yonu bundan turetilir). */
  basparmak: V3;
  /** Dirsegin bakacagi yon (IK kutbu). */
  dirsek: V3;
}

export interface AyakHedefi {
  /** Ayak bilegi (foot kemigi) konumu. */
  bilek: V3;
  /** Ayak acisi [burun kaldirma, burun disari, yana yatma]. */
  aci: V3;
  /** Dizin bakacagi yon (IK kutbu). */
  diz: V3;
  /** Ayak parmaklarinin acisi; verilmezse ayakla birlikte doner. */
  parmakAci?: V3;
}

export interface Poz {
  legen: V3;
  /** Legen acisi [one egilme, donme, yana egilme]. */
  legenAci: V3;
  /** Gogus kafesi acisi; omurga legenden buraya yumusakca dagilir. */
  govdeAci: V3;
  /** Basin gogse gore acisi; artisi ceneyi gogse yaklastirir. */
  basAci: V3;
  /** Kurek kemigi: yuk = omuz silkme (eksi = asagi bastirma), geri = kurekleri sikistirma. */
  kurek: { yuk: number; geri: number };
  el: Readonly<Record<Taraf, ElHedefi>>;
  ayak: Readonly<Record<Taraf, AyakHedefi>>;
  /** 0 = acik el, 1 = tam kavrama. */
  kavrama: number;
  /** Yalniz bir el farkliysa (ornek: sehpaya dayanan acik el). */
  kavramaEl?: Partial<Record<Taraf, number>>;
}

export interface Zincir {
  donus: Partial<Record<Kemik, Q>>;
  nokta: Partial<Record<DinlenmeNoktasi, V3>>;
}

export interface Cozum {
  legen: V3;
  donus: Readonly<Record<Kemik, Q>>;
  burulma: Readonly<Record<BurulmaKemigi, Q>>;
  /** Cozulmus eklem konumlari (dunya). */
  eklem: Readonly<Record<DinlenmeNoktasi, V3>>;
  /** Avuc ortasi: ekipmanin oturdugu nokta. */
  avuc: Readonly<Record<Taraf, V3>>;
  /** Elin bas parmak yonu (dunya): dambil sapi bu eksende durur. */
  elEksen: Readonly<Record<Taraf, V3>>;
  /** Hedefe ulasamayan uzuv icin kalan mesafe (metre). */
  kalan: Readonly<{ el: Record<Taraf, number>; ayak: Record<Taraf, number> }>;
}

const k = (ad: string, t: Taraf) => `${ad}_${t}` as DinlenmeNoktasi;
const kk = (ad: string, t: Taraf) => `${ad}_${t}` as Kemik;

/** Analitik iki kemik IK: kok, hedef ve kutup yonunden orta eklemi bulur. */
export function ikiKemik(
  kok: V3,
  hedef: V3,
  l1: number,
  l2: number,
  kutup: V3,
): { orta: V3; uc: V3; kalan: number } {
  const fark = cikar(hedef, kok);
  const u = birim(fark, [0, -1, 0]);
  const istenen = uzunluk(fark);
  const d = Math.min(Math.max(istenen, Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-5);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  let p = dikBilesen(kutup, u);
  if (uzunluk(p) < 1e-6) p = dikBilesen([0, 0, 1], u);
  p = birim(p);
  const orta = topla(topla(kok, carp(u, a)), carp(p, h));
  const uc = topla(kok, carp(u, d));
  return { orta, uc, kalan: Math.max(istenen - d, 0) };
}

/** Legen, omurga, boyun, bas ve kurek kemiklerinin donmesi ile omuz ve kalca eklemleri. */
export function govdeZinciri(
  poz: Pick<Poz, 'legen' | 'legenAci' | 'govdeAci' | 'basAci' | 'kurek'>,
  d: Dinlenme,
): Zincir {
  const qp = qAci(poz.legenAci);
  const qt = qAci(poz.govdeAci);
  const donus: Partial<Record<Kemik, Q>> = {
    pelvis: qp,
    spine_01: qKuresel(qp, qt, 1 / 3),
    spine_02: qKuresel(qp, qt, 2 / 3),
    spine_03: qt,
    neck_01: qCarp(qt, qAci(carp(poz.basAci, 0.5))),
    head: qCarp(qt, qAci(poz.basAci)),
  };
  const nokta: Partial<Record<DinlenmeNoktasi, V3>> = { pelvis: poz.legen };
  const bagla = (cocuk: DinlenmeNoktasi, ebeveyn: DinlenmeNoktasi, q: Q) => {
    nokta[cocuk] = topla(nokta[ebeveyn] as V3, dondur(q, cikar(d[cocuk], d[ebeveyn])));
  };
  bagla('spine_01', 'pelvis', qp);
  bagla('spine_02', 'spine_01', donus.spine_01 as Q);
  bagla('spine_03', 'spine_02', donus.spine_02 as Q);
  bagla('neck_01', 'spine_03', qt);
  bagla('head', 'neck_01', donus.neck_01 as Q);
  for (const t of ['l', 'r'] as const) {
    const isaret = t === 'l' ? 1 : -1;
    const qk = qCarp(
      qt,
      qCarp(qEksen([0, 1, 0], isaret * poz.kurek.geri), qEksen([0, 0, 1], isaret * poz.kurek.yuk)),
    );
    donus[kk('clavicle', t)] = qk;
    bagla(k('clavicle', t), 'spine_03', qt);
    bagla(k('upperarm', t), k('clavicle', t), qk);
    bagla(k('thigh', t), 'pelvis', qp);
  }
  return { donus, nokta };
}

/** Gogus kafesine bagli bir noktanin dunya konumu; `yerel` dinlenmede spine_03'e gore olculur. */
export function govdeNoktasi(z: Zincir, poz: Pick<Poz, 'govdeAci'>, yerel: V3): V3 {
  return topla(z.nokta.spine_03 as V3, dondur(qAci(poz.govdeAci), yerel));
}

/** Legene bagli bir noktanin dunya konumu; `yerel` dinlenmede pelvis'e gore olculur. */
export function legenNoktasi(poz: Pick<Poz, 'legen' | 'legenAci'>, yerel: V3): V3 {
  return topla(poz.legen, dondur(qAci(poz.legenAci), yerel));
}

/** Elin dinlenmeden hedef yonlere donmesi. */
function elDonusu(d: Dinlenme, t: Taraf, parmak: V3, basparmak: V3): Q {
  return cerceveFarki(
    cikar(d[k('middle_01', t)], d[k('hand', t)]),
    cikar(d[k('index_01', t)], d[k('pinky_01', t)]),
    parmak,
    basparmak,
  );
}

/** Sapin el icindeki yeri: avuc ortasinin bir sap yaricapi kadar onu (dinlenmede avuc one bakar). */
const AVUC_PAYI = 0.02;
function avucYerel(d: Dinlenme, t: Taraf): V3 {
  const el = cikar(d[k('middle_01', t)], d[k('hand', t)]);
  const yan = cikar(d[k('index_01', t)], d[k('pinky_01', t)]);
  const n = birim(capraz(el, yan));
  return topla(carp(el, 0.65), carp(n, n[2] > 0 ? AVUC_PAYI : -AVUC_PAYI));
}

/**
 * Sol elin sapi dogal tutusu: avuc tam `sap` noktasina gelir, bilek on kolun devamindadir.
 * `sapYonu` bas parmak tarafinin baktigi yon, `geri` bilegin geriye kirilma acisidir (radyan).
 */
export function kavra(
  d: Dinlenme,
  omuz: V3,
  sap: V3,
  sapYonu: V3,
  dirsek: V3,
  geri = 0.1,
): ElHedefi {
  const k1 = uzaklik(d.upperarm_l, d.lowerarm_l);
  const k2 = uzaklik(d.lowerarm_l, d.hand_l);
  const eksen = birim(sapYonu);
  let parmak = birim(cikar(sap, omuz));
  let bilek = sap;
  for (let i = 0; i < 24; i++) {
    const q = elDonusu(d, 'l', parmak, eksen);
    bilek = cikar(sap, dondur(q, avucYerel(d, 'l')));
    const kol = ikiKemik(omuz, bilek, k1, k2, dirsek);
    // Parmaklar sapa dik durur; on kol yana egikse bilek o kadar yana kirilir.
    const on = birim(dikBilesen(cikar(kol.uc, kol.orta), eksen), parmak);
    const hedef = dondur(qEksen(eksen, geri), on);
    parmak = birim(topla(carp(parmak, 0.5), carp(hedef, 0.5)), hedef);
  }
  return { bilek, parmak, basparmak: eksen, dirsek };
}

export function coz(poz: Poz, d: Dinlenme): Cozum {
  const z = govdeZinciri(poz, d);
  const donus = { ...z.donus } as Record<Kemik, Q>;
  const eklem = { ...z.nokta } as Record<DinlenmeNoktasi, V3>;
  const burulma = {} as Record<BurulmaKemigi, Q>;
  const avuc = {} as Record<Taraf, V3>;
  const elEksen = {} as Record<Taraf, V3>;
  const kalan = { el: { l: 0, r: 0 }, ayak: { l: 0, r: 0 } };

  for (const t of ['l', 'r'] as const) {
    // Bacak: kalca -> diz -> ayak bilegi
    const kalca = eklem[k('thigh', t)];
    const ayak = poz.ayak[t];
    const l1 = uzaklik(d[k('thigh', t)], d[k('calf', t)]);
    const l2 = uzaklik(d[k('calf', t)], d[k('foot', t)]);
    const bacak = ikiKemik(kalca, ayak.bilek, l1, l2, ayak.diz);
    eklem[k('calf', t)] = bacak.orta;
    eklem[k('foot', t)] = bacak.uc;
    kalan.ayak[t] = bacak.kalan;
    const dizOn = birim(dikBilesen(ayak.diz, birim(cikar(bacak.uc, kalca))), [0, 0, 1]);
    donus[kk('thigh', t)] = cerceveFarki(
      cikar(d[k('calf', t)], d[k('thigh', t)]),
      [0, 0, 1],
      cikar(bacak.orta, kalca),
      dizOn,
    );
    donus[kk('calf', t)] = cerceveFarki(
      cikar(d[k('foot', t)], d[k('calf', t)]),
      [0, 0, 1],
      cikar(bacak.uc, bacak.orta),
      dizOn,
    );
    const qAyak = qAci(ayak.aci);
    donus[kk('foot', t)] = qAyak;
    donus[kk('ball', t)] = ayak.parmakAci ? qAci(ayak.parmakAci) : qAyak;
    eklem[k('ball', t)] = topla(bacak.uc, dondur(qAyak, cikar(d[k('ball', t)], d[k('foot', t)])));

    // Kol: omuz -> dirsek -> bilek
    const omuz = eklem[k('upperarm', t)];
    const el = poz.el[t];
    const k1 = uzaklik(d[k('upperarm', t)], d[k('lowerarm', t)]);
    const k2 = uzaklik(d[k('lowerarm', t)], d[k('hand', t)]);
    const kol = ikiKemik(omuz, el.bilek, k1, k2, el.dirsek);
    eklem[k('lowerarm', t)] = kol.orta;
    eklem[k('hand', t)] = kol.uc;
    kalan.el[t] = kol.kalan;
    const dirsekYon = birim(dikBilesen(el.dirsek, birim(cikar(kol.uc, omuz))), [0, 0, -1]);
    donus[kk('upperarm', t)] = cerceveFarki(
      cikar(d[k('lowerarm', t)], d[k('upperarm', t)]),
      [0, 0, -1],
      cikar(kol.orta, omuz),
      dirsekYon,
    );
    // Omuz basi: kurek kemigine gore burulmadan yalniz yon degistirir.
    const ustDin = cikar(d[k('lowerarm', t)], d[k('upperarm', t)]);
    const qKurek = donus[kk('clavicle', t)];
    const omuzBasi = qCarp(enKisaDonus(dondur(qKurek, ustDin), cikar(kol.orta, omuz)), qKurek);
    burulma[`upperarm_twist_01_${t}`] = omuzBasi;
    burulma[`upperarm_twist_02_${t}`] = qKuresel(omuzBasi, donus[kk('upperarm', t)], 0.5);
    const qEl = elDonusu(d, t, el.parmak, el.basparmak);
    const onKolDin = cikar(d[k('hand', t)], d[k('lowerarm', t)]);
    const onKolYeni = cikar(kol.uc, kol.orta);
    const qMentese = cerceveFarki(onKolDin, [0, 0, -1], onKolYeni, dirsekYon);
    // Dinlenmede avuc one bakar; ice donme (pronasyon) yonu bellidir, aci o yonde sayilir ki
    // yarim tura yakin burulmada kas ters tarafa donmesin.
    const eksen = birim(onKolYeni);
    const el0 = dikBilesen(dondur(qMentese, [0, 0, 1]), eksen);
    const el1 = dikBilesen(dondur(qEl, [0, 0, 1]), eksen);
    const yonIsaret = t === 'l' ? 1 : -1;
    let aci = yonIsaret * Math.atan2(nokta(capraz(el0, el1), eksen), nokta(el0, el1));
    if (aci < -Math.PI / 2) aci += 2 * Math.PI;
    donus[kk('lowerarm', t)] = qMentese;
    for (const [ad, oran] of [
      ['lowerarm_twist_01', 0.5],
      ['lowerarm_twist_02', 0.95],
    ] as const) {
      burulma[`${ad}_${t}`] = qCarp(qEksen(eksen, yonIsaret * aci * oran), qMentese);
    }
    donus[kk('hand', t)] = qEl;
    avuc[t] = topla(kol.uc, dondur(qEl, avucYerel(d, t)));
    elEksen[t] = birim(dondur(qEl, cikar(d[k('index_01', t)], d[k('pinky_01', t)])));
  }

  return { legen: poz.legen, donus, burulma, eklem, avuc, elEksen, kalan };
}

/** Iki pozun arasi: konumlar dogrusal, yonler birim vektor olarak karistirilir. */
export function pozAradeger(a: Poz, b: Poz, t: number): Poz {
  const s = (x: number, y: number) => x + (y - x) * t;
  const v = (x: V3, y: V3): V3 => [s(x[0], y[0]), s(x[1], y[1]), s(x[2], y[2])];
  const yon = (x: V3, y: V3): V3 => birim(v(x, y), x);
  const el = (x: ElHedefi, y: ElHedefi): ElHedefi => ({
    bilek: v(x.bilek, y.bilek),
    parmak: yon(x.parmak, y.parmak),
    basparmak: yon(x.basparmak, y.basparmak),
    dirsek: yon(x.dirsek, y.dirsek),
  });
  const ayak = (x: AyakHedefi, y: AyakHedefi): AyakHedefi => ({
    bilek: v(x.bilek, y.bilek),
    aci: v(x.aci, y.aci),
    diz: yon(x.diz, y.diz),
    ...(x.parmakAci && y.parmakAci && { parmakAci: v(x.parmakAci, y.parmakAci) }),
  });
  return {
    legen: v(a.legen, b.legen),
    legenAci: v(a.legenAci, b.legenAci),
    govdeAci: v(a.govdeAci, b.govdeAci),
    basAci: v(a.basAci, b.basAci),
    kurek: { yuk: s(a.kurek.yuk, b.kurek.yuk), geri: s(a.kurek.geri, b.kurek.geri) },
    el: { l: el(a.el.l, b.el.l), r: el(a.el.r, b.el.r) },
    ayak: { l: ayak(a.ayak.l, b.ayak.l), r: ayak(a.ayak.r, b.ayak.r) },
    kavrama: s(a.kavrama, b.kavrama),
    ...(a.kavramaEl && { kavramaEl: a.kavramaEl }),
  };
}

/** Sol el hedefinden sag el hedefi (X'te aynalama). */
export function elAynala(e: ElHedefi): ElHedefi {
  return {
    bilek: aynala(e.bilek),
    parmak: aynala(e.parmak),
    basparmak: aynala(e.basparmak),
    dirsek: aynala(e.dirsek),
  };
}

/** Sol ayak hedefinden sag ayak hedefi. */
export function ayakAynala(a: AyakHedefi): AyakHedefi {
  const aci = (v: V3): V3 => [v[0], -v[1], -v[2]];
  return {
    bilek: aynala(a.bilek),
    aci: aci(a.aci),
    diz: aynala(a.diz),
    ...(a.parmakAci && { parmakAci: aci(a.parmakAci) }),
  };
}

/** Bir uzvun dinlenmedeki toplam uzunlugu. */
export function uzuvBoyu(d: Dinlenme, uzuv: 'kol' | 'bacak', t: Taraf = 'l'): number {
  return uzuv === 'kol'
    ? uzaklik(d[k('upperarm', t)], d[k('lowerarm', t)]) +
        uzaklik(d[k('lowerarm', t)], d[k('hand', t)])
    : uzaklik(d[k('thigh', t)], d[k('calf', t)]) + uzaklik(d[k('calf', t)], d[k('foot', t)]);
}

export const kemikDonusu = (c: Cozum, kemik: Kemik): Q => c.donus[kemik] ?? BIRIM_Q;
export const yonAcisi = (a: V3, b: V3): number =>
  Math.acos(Math.min(1, Math.max(-1, nokta(birim(a), birim(b)))));

const karsiAd = (ad: string): string =>
  ad.endsWith('_l') ? `${ad.slice(0, -1)}r` : ad.endsWith('_r') ? `${ad.slice(0, -1)}l` : ad;

function kayitAynala<T>(kayit: Readonly<Record<string, T>>, f: (x: T) => T): Record<string, T> {
  return Object.fromEntries(Object.entries(kayit).map(([ad, x]) => [karsiAd(ad), f(x)]));
}

/** Pozun ayna goruntusu: sol yan icin yazilan hareketin sag yani. */
export function pozAynala(p: Poz): Poz {
  const aci = (v: V3): V3 => [v[0], -v[1], -v[2]];
  return {
    legen: aynala(p.legen),
    legenAci: aci(p.legenAci),
    govdeAci: aci(p.govdeAci),
    basAci: aci(p.basAci),
    kurek: p.kurek,
    el: { l: elAynala(p.el.r), r: elAynala(p.el.l) },
    ayak: { l: ayakAynala(p.ayak.r), r: ayakAynala(p.ayak.l) },
    kavrama: p.kavrama,
    ...(p.kavramaEl && {
      kavramaEl: { l: p.kavramaEl.r ?? p.kavrama, r: p.kavramaEl.l ?? p.kavrama },
    }),
  };
}

/** Cozumun ayna goruntusu; model iki yana simetriktir. */
export function cozumAynala(c: Cozum): Cozum {
  const q = (x: Q): Q => [x[0], -x[1], -x[2], x[3]];
  return {
    legen: aynala(c.legen),
    donus: kayitAynala(c.donus, q) as Cozum['donus'],
    burulma: kayitAynala(c.burulma, q) as Cozum['burulma'],
    eklem: kayitAynala(c.eklem, aynala) as Cozum['eklem'],
    avuc: { l: aynala(c.avuc.r), r: aynala(c.avuc.l) },
    elEksen: { l: aynala(c.elEksen.r), r: aynala(c.elEksen.l) },
    kalan: {
      el: { l: c.kalan.el.r, r: c.kalan.el.l },
      ayak: { l: c.kalan.ayak.r, r: c.kalan.ayak.l },
    },
  };
}
