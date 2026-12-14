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

export const toplamSure = (fazlar: readonly Faz[]): number =>
  fazlar.reduce((t, f) => t + f.sn, 0);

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
  const tekrar = Math.floor(guvenli / toplam);
  let ic = guvenli - tekrar * toplam;
  for (let i = 0; i < fazlar.length; i++) {
    const sn = (fazlar[i] as Faz).sn;
    if (ic < sn || i === fazlar.length - 1) {
      const oran = sn > 0 ? Math.min(ic / sn, 1) : 1;
      return { tekrar, fazIndeks: i, oran, kalan: Math.max(sn - ic, 0) };
    }
    ic -= sn;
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
