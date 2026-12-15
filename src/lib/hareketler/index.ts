// Animasyonu hazir hareketlerin kaydi; metni olan ama burada olmayan hareket "hazirlaniyor" gorunur.
import type { HareketAnimasyonu, HareketMetni } from '../hareket';
import { HAREKET_METINLERI, YON_METINLERI } from '../../veri/hareketMetin';
import { bulgarian } from './bulgarian';
import { cableCrunch } from './cable_crunch';
import { calfRaise } from './calf_raise';
import { deepSquat } from './deep_squat';
import { facePull } from './face_pull';
import { hammerCurl } from './hammer_curl';
import { hangingKneeRaise } from './hanging_knee_raise';
import { hipAbduction, hipAdduction } from './hip_abduction';
import { hipThrust } from './hip_thrust';
import { horizLegPress } from './horiz_leg_press';
import { inclineCurl } from './incline_curl';
import { inclinePress } from './incline_press';
import { latPulldown } from './lat_pulldown';
import { lateralRaise } from './lateral_raise';
import { legExtension } from './leg_extension';
import { overheadTriceps } from './overhead_triceps';
import { pecDeck } from './pec_deck';
import { pullup } from './pullup';
import { rdl } from './rdl';
import { ropePushdown } from './rope_pushdown';
import { seatedLegCurl } from './seated_leg_curl';
import { seatedRow } from './seated_row';
import { shoulderPress } from './shoulder_press';
import { singleArmRow } from './single_arm_row';

export const ANIMASYONLAR: Readonly<Record<string, HareketAnimasyonu>> = Object.fromEntries(
  [
    bulgarian,
    cableCrunch,
    calfRaise,
    deepSquat,
    facePull,
    hammerCurl,
    hangingKneeRaise,
    hipAbduction,
    hipThrust,
    horizLegPress,
    inclineCurl,
    inclinePress,
    latPulldown,
    lateralRaise,
    legExtension,
    overheadTriceps,
    pecDeck,
    pullup,
    rdl,
    ropePushdown,
    seatedLegCurl,
    seatedRow,
    shoulderPress,
    singleArmRow,
  ].map((a) => [a.id, a]),
);

/** Ayni makinedeki ters yon: `<hareket-id>/<yon>`; kendi basina hareket sayilmaz (ADR-0007). */
export const YON_ANIMASYONLARI: Readonly<Record<string, HareketAnimasyonu>> = {
  [hipAdduction.id]: hipAdduction,
};

export const HAREKETLER: readonly HareketMetni[] = HAREKET_METINLERI;

export const hareketBul = (id: string): HareketMetni | undefined =>
  HAREKETLER.find((h) => h.id === id) ?? YON_METINLERI.find((h) => h.id === id);

export const animasyonBul = (id: string): HareketAnimasyonu | undefined =>
  ANIMASYONLAR[id] ?? YON_ANIMASYONLARI[id];

/** Yon eki atilmis kimlik: life-app'in tanidigi 24 kimlikten biri. */
export const anaKimlik = (id: string): string => id.split('/')[0] ?? id;

/** Hareketin secilebilir yonleri; tek yonlu harekette bos. */
export function yonler(id: string): readonly HareketMetni[] {
  const ana = anaKimlik(id);
  const ters = YON_METINLERI.filter((h) => anaKimlik(h.id) === ana);
  const asil = hareketBul(ana);
  return ters.length > 0 && asil ? [asil, ...ters] : [];
}

/** Adres hash'inden hareket kimligi; bilinmeyen kimlik bos doner (ADR-0004). */
export function hashtenKimlik(hash: string): string {
  const aday = decodeURIComponent(hash.replace(/^#/, '')).trim();
  return hareketBul(aday) ? aday : '';
}
