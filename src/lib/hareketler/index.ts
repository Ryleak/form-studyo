// Animasyonu hazir hareketlerin kaydi; metni olan ama burada olmayan hareket "hazirlaniyor" gorunur.
import type { HareketAnimasyonu, HareketMetni } from '../hareket';
import { HAREKET_METINLERI, YON_METINLERI } from '../../veri/hareketMetin';
import { ISINMA_METINLERI, SIRALAR, SOGUMA_METINLERI, type Sira } from '../../veri/isinmaMetin';
import { sagYan } from './ayna';
import { bacakSavurma } from './bacak_savurma';
import { bantDisRotasyon } from './bant_dis_rotasyon';
import { crossTrainer } from './cross_trainer';
import { donusluHamle } from './donuslu_hamle';
import { egimliYuruyus } from './egimli_yuruyus';
import { esnemeArkaBacak } from './esneme_arka_bacak';
import { esnemeGogus } from './esneme_gogus';
import { esnemeKalca } from './esneme_kalca';
import { esnemeKalcaBukucu } from './esneme_kalca_bukucu';
import { esnemeKanat } from './esneme_kanat';
import { gogusAcma } from './gogus_acma';
import { hipHinge } from './hip_hinge';
import { kalcaKoprusu } from './kalca_koprusu';
import { kediDeve } from './kedi_deve';
import { kurekSinavi } from './kurek_sinavi';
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

/** Isinma ve soguma; life-app'in 24 kimliginden ayri tutulur (ADR-0008). */
export const EK_ANIMASYONLAR: Readonly<Record<string, HareketAnimasyonu>> = Object.fromEntries(
  [
    bacakSavurma,
    bantDisRotasyon,
    crossTrainer,
    donusluHamle,
    egimliYuruyus,
    esnemeArkaBacak,
    esnemeGogus,
    esnemeKalca,
    esnemeKalcaBukucu,
    esnemeKanat,
    gogusAcma,
    hipHinge,
    kalcaKoprusu,
    kediDeve,
    kurekSinavi,
  ].map((a) => [a.id, a]),
);

/** Sol yani yazilan, sag yani aynalanan hareketler. */
const TEK_YANLILAR = [
  bacakSavurma,
  donusluHamle,
  gogusAcma,
  esnemeKalcaBukucu,
  esnemeArkaBacak,
  esnemeKalca,
];

/** Ayni hareketin ters yonu ya da sag yani: `<hareket-id>/<yon>` (ADR-0007, ADR-0008). */
export const YON_ANIMASYONLARI: Readonly<Record<string, HareketAnimasyonu>> = Object.fromEntries(
  [hipAdduction, ...TEK_YANLILAR.map(sagYan)].map((a) => [a.id, a]),
);

const yanAdi = (m: HareketMetni): HareketMetni =>
  TEK_YANLILAR.some((a) => a.id === m.id) ? { ...m, yon: 'Sol yan' } : m;

export const ISINMALAR: readonly HareketMetni[] = ISINMA_METINLERI.map(yanAdi);
export const SOGUMALAR: readonly HareketMetni[] = SOGUMA_METINLERI.map(yanAdi);

const YONLULER: readonly HareketMetni[] = [
  ...YON_METINLERI,
  ...[...ISINMALAR, ...SOGUMALAR]
    .filter((m) => m.yon)
    .map((m) => ({ ...m, id: `${m.id}/sag`, yon: 'Sağ yan' })),
];

export const HAREKETLER: readonly HareketMetni[] = HAREKET_METINLERI;

export const hareketBul = (id: string): HareketMetni | undefined =>
  [HAREKETLER, ISINMALAR, SOGUMALAR, YONLULER].flat().find((h) => h.id === id);

export const animasyonBul = (id: string): HareketAnimasyonu | undefined =>
  ANIMASYONLAR[id] ?? EK_ANIMASYONLAR[id] ?? YON_ANIMASYONLARI[id];

/** Yon eki atilmis kimlik. */
export const anaKimlik = (id: string): string => id.split('/')[0] ?? id;

/** Hareketin secilebilir yonleri; tek yonlu harekette bos. */
export function yonler(id: string): readonly HareketMetni[] {
  const ana = anaKimlik(id);
  const ters = YONLULER.filter((h) => anaKimlik(h.id) === ana);
  const asil = hareketBul(ana);
  return ters.length > 0 && asil ? [asil, ...ters] : [];
}

/** Adres hash'inden hareket kimligi; bilinmeyen kimlik bos doner (ADR-0004). */
export function hashtenKimlik(hash: string): string {
  const aday = decodeURIComponent(hash.replace(/^#/, '')).trim();
  return hareketBul(aday) ? aday : '';
}

export const siraBul = (id: string): Sira | undefined => SIRALAR.find((s) => s.id === id);

/** Adres hash'inden hazir sira. */
export const hashtenSira = (hash: string): Sira | undefined =>
  siraBul(decodeURIComponent(hash.replace(/^#/, '')).trim());
