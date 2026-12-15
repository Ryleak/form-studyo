// Hazir siranin ekranda yazilan bilgileri.
import type { Sira } from '../veri/isinmaMetin';
import { hareketBul } from './hareketler/index';

/** Siradaki adimin adi; tek yanli hareketlerde yani da yazar. */
export function adimAdi(id: string): string {
  const m = hareketBul(id);
  if (!m) return id;
  return m.yon ? `${m.ad} · ${m.yon}` : m.ad;
}

/** Adimin bitmesine kalan sure: "4:05". */
export function kalanYazi(sira: Sira, adim: number, t: number): string {
  const kalan = Math.ceil(Math.max((sira.adimlar[adim]?.sn ?? 0) - t, 0));
  return `${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}`;
}
