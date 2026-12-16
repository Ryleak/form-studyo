// Tekrarin zaman cizelgesi: ekran ve animasyon ayni fonksiyonu kullanir (CLAUDE.md §3.6).
import type { Faz } from './hareket';

export interface ZamanDurumu {
  /** 0'dan baslayan tekrar sirasi. */
  tekrar: number;
  fazIndeks: number;
  /** Faz icindeki ilerleme, 0..1. */
  oran: number;
  /** Fazin bitmesine kalan saniye. */
  kalan: number;
}

/** Sinira bu kadar yakin zaman sinirin kendisidir; ondalik toplama hatasi (0.8 + 7.3) fazi geri atmaz. */
const PAY = 1e-6;

export const toplamSure = (fazlar: readonly Faz[]): number => fazlar.reduce((t, f) => t + f.sn, 0);

/** i. fazin tekrar icindeki baslangic saniyesi. */
export function fazBaslangici(fazlar: readonly Faz[], i: number): number {
  let t = 0;
  for (let j = 0; j < i && j < fazlar.length; j++) t += (fazlar[j] as Faz).sn;
  return t;
}

export function zamandaDurum(fazlar: readonly Faz[], t: number): ZamanDurumu {
  const toplam = toplamSure(fazlar);
  if (toplam <= 0 || fazlar.length === 0) return { tekrar: 0, fazIndeks: 0, oran: 0, kalan: 0 };
  const guvenli = Math.max(t, 0);
  const tekrar = Math.floor((guvenli + PAY) / toplam);
  let ic = Math.max(guvenli - tekrar * toplam, 0);
  for (let i = 0; i < fazlar.length; i++) {
    const sn = (fazlar[i] as Faz).sn;
    if (ic < sn - PAY || i === fazlar.length - 1) {
      const oran = sn > 0 ? Math.min(ic / sn, 1) : 1;
      return { tekrar, fazIndeks: i, oran, kalan: Math.max(sn - ic, 0) };
    }
    ic = Math.max(ic - sn, 0);
  }
  return { tekrar, fazIndeks: 0, oran: 0, kalan: 0 };
}

/** Bir sonraki faz sinirinin mutlak zamani (adim adim ilerleme icin). */
export function sonrakiSinir(fazlar: readonly Faz[], t: number): number {
  const toplam = toplamSure(fazlar);
  const d = zamandaDurum(fazlar, t);
  return d.tekrar * toplam + fazBaslangici(fazlar, d.fazIndeks + 1);
}

/** Bir onceki faz sinirinin mutlak zamani; faz basindaysa bir oncekine gider. */
export function oncekiSinir(fazlar: readonly Faz[], t: number): number {
  const toplam = toplamSure(fazlar);
  const d = zamandaDurum(fazlar, t);
  const bas = d.tekrar * toplam + fazBaslangici(fazlar, d.fazIndeks);
  if (t - bas > 0.05) return bas;
  if (d.fazIndeks > 0) return d.tekrar * toplam + fazBaslangici(fazlar, d.fazIndeks - 1);
  return Math.max(bas - (fazlar[fazlar.length - 1] as Faz).sn, 0);
}

/** Tempo dizgisi: faz saniyeleri sirayla ("1-3-1-1-1.5"). */
export const tempoDizgisi = (fazlar: readonly Faz[]): string =>
  fazlar.map((f) => String(f.sn)).join('-');

/**
 * Govdedeki nefes miktari (0 bos, 1 dolu). Art arda gelen ayni nefes fazlari tek nefestir;
 * tutma fazinda onceki nefes neyse o kalir.
 */
export function nefesDolulugu(fazlar: readonly Faz[], i: number, oran: number): number {
  const n = fazlar.length;
  const faz = (j: number) => fazlar[((j % n) + n) % n] as Faz;
  const tip = faz(i).nefes;
  if (tip === 'hold') {
    for (let j = 1; j < n; j++) {
      const t = faz(i - j).nefes;
      if (t !== 'hold') return t === 'in' ? 1 : 0;
    }
    return 1;
  }
  let once = 0;
  let sonra = 0;
  for (let j = 1; j < n && faz(i - j).nefes === tip; j++) once += faz(i - j).sn;
  for (let j = 1; j < n && faz(i + j).nefes === tip; j++) sonra += faz(i + j).sn;
  const toplam = once + faz(i).sn + sonra;
  const k = toplam > 0 ? (once + faz(i).sn * oran) / toplam : 1;
  const yumusak = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(Math.max(k, 0), 1));
  return tip === 'in' ? yumusak : 1 - yumusak;
}

/** Hareketin ilk hareketli fazi: golge pozlar onun basi ve sonudur. */
export const ilkHareketliFaz = (fazlar: readonly Faz[]): Faz | undefined =>
  fazlar.find((f) => f.bas !== f.bitis);
