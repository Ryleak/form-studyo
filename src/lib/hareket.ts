// Hareket verisinin turleri ve anahtar pozlardan ara poz uretimi.
import type { Cozum, Dinlenme, Poz } from './iskelet';
import type { V3 } from './vektor';

export type KasGrubu =
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'adductors'
  | 'calves'
  | 'abs'
  | 'chest'
  | 'back'
  | 'delts'
  | 'biceps'
  | 'triceps';

export type GunKodu = 'altA' | 'ustA' | 'altB' | 'ustB';
export type NefesTipi = 'in' | 'hold' | 'out';

export interface Faz {
  anahtar: string;
  etiket: string;
  sn: number;
  /** Fazin basladigi ve bittigi anahtar pozun adi. */
  bas: string;
  bitis: string;
  nefes: NefesTipi;
  ipucu: string;
}

export interface HareketMetni {
  id: string;
  gunler: readonly GunKodu[];
  ad: string;
  /** Agirlik disi hareket; bos ise agirlik hareketidir (ADR-0008). */
  bolum?: 'isinma' | 'soguma';
  /** Kas calismaz, gerilir: renk ve baslik yazilari buna gore degisir. */
  esneme?: true;
  /** Iki yonlu makinede secim dugmesinin yazisi. */
  yon?: string;
  ozet: string;
  tekrar: number;
  dinlenmeSn: number;
  birincil: readonly KasGrubu[];
  yardimci: readonly KasGrubu[];
  form: string;
  nefes: string;
  hatalar: readonly string[];
  fazlar: readonly Faz[];
}

/** Anahtar poz parametreleri: hareketin kendi anlamli sayilari (derinlik, govde acisi ...). */
export type Parametre = Readonly<Record<string, number>>;

export type EkipmanParcasi =
  | { tur: 'bar'; merkez: V3; yon: V3; boy: number; plaka: number }
  | { tur: 'dambil'; merkez: V3; yon: V3 }
  | { tur: 'kutu'; merkez: V3; boyut: V3; aci: V3; renk: 'ped' | 'metal' }
  | { tur: 'silindir'; merkez: V3; yon: V3; boy: number; yaricap: number; renk: 'ped' | 'metal' }
  | { tur: 'kablo'; bas: V3; son: V3 };

export interface HareketAnimasyonu {
  id: string;
  /** Faz verisindeki `bas`/`bitis` adlarinin her biri burada tanimlidir. */
  anahtarPozlar: Readonly<Record<string, Parametre>>;
  poz: (p: Parametre, d: Dinlenme) => Poz;
  ekipman: (c: Cozum, p: Parametre) => readonly EkipmanParcasi[];
  /** Yolu izlenen nokta (ornek: bar ortasi); yoksa iz cizilmez. */
  iz?: (c: Cozum, p: Parametre) => V3;
  kamera: { hedef: V3; uzaklik: number; genis?: number; sagdan?: true };
  /** Ayak yerde ya da sabit basamakta degilse (makine kolu, asili durus) false. */
  ayakSabit?: false;
  /** Surekli dongu (yuruyus): faz sinirinda yavaslamaz. */
  dongu?: true;
  baslangic: string;
  bitis: string;
}

/** Yumusak gecis: hareket fazlarinda hizlanip yavaslar. */
export const yumusat = (t: number): number =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.min(Math.max(t, 0), 1));

export function parametreAradeger(a: Parametre, b: Parametre, t: number): Parametre {
  const sonuc: Record<string, number> = {};
  for (const ad of Object.keys(a)) {
    const x = a[ad] as number;
    const y = b[ad] ?? x;
    sonuc[ad] = x + (y - x) * t;
  }
  return sonuc;
}

export function fazParametresi(anim: HareketAnimasyonu, faz: Faz, oran: number): Parametre {
  const a = anim.anahtarPozlar[faz.bas];
  const b = anim.anahtarPozlar[faz.bitis];
  if (!a || !b) throw new Error(`${anim.id}: ${faz.bas}/${faz.bitis} anahtar pozu yok`);
  return parametreAradeger(a, b, anim.dongu ? oran : yumusat(oran));
}

/** Ozet metnindeki eski tempo ekini atar; tempo fazlardan hesaplanir. */
export const ozetTemiz = (ozet: string): string => ozet.replace(/\s*·\s*Tempo.*$/u, '');

export const KAS_ETIKETLERI: Readonly<Record<KasGrubu, string>> = {
  glutes: 'Kalça',
  quads: 'Ön bacak',
  hamstrings: 'Arka bacak',
  adductors: 'İç bacak',
  calves: 'Baldır',
  abs: 'Karın',
  chest: 'Göğüs',
  back: 'Sırt (kanat)',
  delts: 'Omuz',
  biceps: 'Ön kol (biceps)',
  triceps: 'Arka kol (triceps)',
};

export const NEFES_ETIKETLERI: Readonly<Record<NefesTipi, string>> = {
  in: 'Burundan al',
  hold: 'Tut, karın kilitli',
  out: 'Ver: “tıssss”',
};

/** Isinma ve esnetmede nefes rahattir; agirliktaki "tiss" ve karin kilidi yoktur. */
export const SAKIN_NEFES_ETIKETLERI: Readonly<Record<NefesTipi, string>> = {
  in: 'Burundan al',
  hold: 'Kısa dur',
  out: 'Yavaşça ver',
};
