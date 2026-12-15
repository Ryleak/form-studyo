// Animasyonu hazir hareketlerin kaydi; metni olan ama burada olmayan hareket "hazirlaniyor" gorunur.
import type { HareketAnimasyonu, HareketMetni } from '../hareket';
import { HAREKET_METINLERI } from '../../veri/hareketMetin';
import { deepSquat } from './deep_squat';
import { hipThrust } from './hip_thrust';
import { inclinePress } from './incline_press';
import { latPulldown } from './lat_pulldown';
import { rdl } from './rdl';

export const ANIMASYONLAR: Readonly<Record<string, HareketAnimasyonu>> = Object.fromEntries(
  [deepSquat, rdl, hipThrust, latPulldown, inclinePress].map((a) => [a.id, a]),
);

export const HAREKETLER: readonly HareketMetni[] = HAREKET_METINLERI;

export const hareketBul = (id: string): HareketMetni | undefined =>
  HAREKETLER.find((h) => h.id === id);

export const animasyonBul = (id: string): HareketAnimasyonu | undefined => ANIMASYONLAR[id];

/** Adres hash'inden hareket kimligi; bilinmeyen kimlik bos doner (ADR-0004). */
export function hashtenKimlik(hash: string): string {
  const aday = decodeURIComponent(hash.replace(/^#/, '')).trim();
  return hareketBul(aday) ? aday : '';
}
