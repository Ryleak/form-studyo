// Animasyonu hazir hareketlerin kaydi; metni olan ama burada olmayan hareket "hazirlaniyor" gorunur.
import type { HareketAnimasyonu, HareketMetni } from '../hareket';
import { HAREKET_METINLERI } from '../../veri/hareketMetin';
import { bulgarian } from './bulgarian';
import { cableCrunch } from './cable_crunch';
import { calfRaise } from './calf_raise';
import { deepSquat } from './deep_squat';
import { facePull } from './face_pull';
import { hammerCurl } from './hammer_curl';
import { hangingKneeRaise } from './hanging_knee_raise';
import { hipAbduction } from './hip_abduction';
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

export const HAREKETLER: readonly HareketMetni[] = HAREKET_METINLERI;

export const hareketBul = (id: string): HareketMetni | undefined =>
  HAREKETLER.find((h) => h.id === id);

export const animasyonBul = (id: string): HareketAnimasyonu | undefined => ANIMASYONLAR[id];

/** Adres hash'inden hareket kimligi; bilinmeyen kimlik bos doner (ADR-0004). */
export function hashtenKimlik(hash: string): string {
  const aday = decodeURIComponent(hash.replace(/^#/, '')).trim();
  return hareketBul(aday) ? aday : '';
}
