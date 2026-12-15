// Modeldeki kas parcalari. Sira numarasi sporcu.glb icindeki kimliktir; siralama degistirilemez.
import type { HareketMetni, KasGrubu } from '../lib/hareket';

export const KASLAR = [
  { id: 'gogus_ust', ad: 'Üst göğüs' },
  { id: 'gogus', ad: 'Göğüs (büyük pektoral)' },
  { id: 'serratus', ad: 'Serratus (testere kası)' },
  { id: 'karin_dis_oblik', ad: 'Dış oblik (yan karın)' },
  { id: 'karin_duz', ad: 'Düz karın (karın bölmeleri)' },
  { id: 'kanat', ad: 'Kanat (latissimus)' },
  { id: 'trapez_ust', ad: 'Üst trapez' },
  { id: 'trapez_orta', ad: 'Orta trapez' },
  { id: 'trapez_alt', ad: 'Alt trapez' },
  { id: 'romboid', ad: 'Romboid' },
  { id: 'infraspinatus', ad: 'İnfraspinatus (döndürücü manşet)' },
  { id: 'teres', ad: 'Teres major' },
  { id: 'bel', ad: 'Bel doğrultucular (erector spinae)' },
  { id: 'omuz_on', ad: 'Ön omuz' },
  { id: 'omuz_yan', ad: 'Yan omuz' },
  { id: 'omuz_arka', ad: 'Arka omuz' },
  { id: 'biceps', ad: 'Biceps' },
  { id: 'brachialis', ad: 'Brachialis' },
  { id: 'triceps_uzun', ad: 'Triceps uzun baş' },
  { id: 'triceps_yan', ad: 'Triceps yan baş' },
  { id: 'triceps_ic', ad: 'Triceps iç baş' },
  { id: 'brachioradialis', ad: 'Brachioradialis (ön kol)' },
  { id: 'onkol_arka', ad: 'Ön kol açıcılar' },
  { id: 'onkol_on', ad: 'Ön kol bükücüler' },
  { id: 'kalca_buyuk', ad: 'Büyük kalça (gluteus maximus)' },
  { id: 'kalca_orta', ad: 'Orta kalça (gluteus medius)' },
  { id: 'tfl', ad: 'Tensor fasciae latae' },
  { id: 'itb', ad: 'İliotibial bant' },
  { id: 'rektus_femoris', ad: 'Ön bacak: rectus femoris' },
  { id: 'vastus_lateralis', ad: 'Ön bacak: vastus lateralis (dış)' },
  { id: 'vastus_medialis', ad: 'Ön bacak: vastus medialis (iç)' },
  { id: 'vastus_intermedius', ad: 'Ön bacak: vastus intermedius' },
  { id: 'sartorius', ad: 'Sartorius (terzi kası)' },
  { id: 'kalca_bukucu', ad: 'Kalça bükücü (iliopsoas)' },
  { id: 'ic_bacak', ad: 'İç bacak (adduktörler)' },
  { id: 'adduktor_magnus', ad: 'Büyük iç bacak (adductor magnus)' },
  { id: 'biceps_femoris', ad: 'Arka bacak: biceps femoris (dış)' },
  { id: 'semitendinosus', ad: 'Arka bacak: semitendinosus' },
  { id: 'semimembranosus', ad: 'Arka bacak: semimembranosus' },
  { id: 'baldir', ad: 'Baldır (gastroknemius)' },
  { id: 'soleus', ad: 'Soleus' },
  { id: 'tibialis', ad: 'Kaval önü (tibialis anterior)' },
  { id: 'peroneus', ad: 'Baldır yan (peroneus)' },
  { id: 'boyun_on', ad: 'Boyun önü (SCM)' },
  { id: 'boyun_arka', ad: 'Boyun arkası' },
  { id: 'gogus_kucuk', ad: 'Küçük göğüs' },
  { id: 'karin_ic_oblik', ad: 'İç oblik' },
] as const;

export type KasId = (typeof KASLAR)[number]['id'];

const GRUP_KASLARI: Readonly<Record<KasGrubu, readonly KasId[]>> = {
  glutes: ['kalca_buyuk', 'kalca_orta'],
  quads: ['rektus_femoris', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'],
  hamstrings: ['biceps_femoris', 'semitendinosus', 'semimembranosus'],
  adductors: ['ic_bacak', 'adduktor_magnus'],
  calves: ['baldir', 'soleus'],
  abs: ['karin_duz', 'karin_dis_oblik'],
  chest: ['gogus', 'gogus_ust'],
  back: ['kanat', 'teres', 'trapez_orta', 'trapez_alt', 'romboid'],
  delts: ['omuz_on', 'omuz_yan', 'omuz_arka'],
  biceps: ['biceps', 'brachialis'],
  triceps: ['triceps_uzun', 'triceps_yan', 'triceps_ic'],
};

export interface CalisanKaslar {
  birincil: readonly KasId[];
  yardimci: readonly KasId[];
  /** Tek yanli hareket: yalniz bu yanin kaslari boyanir. */
  taraf?: 'l' | 'r';
}

/** Grubun tamami degil yalniz bir bolumu calisan hareketler. */
const AYRINTI: Readonly<Record<string, CalisanKaslar>> = {
  deep_squat: {
    birincil: [
      'vastus_lateralis',
      'vastus_medialis',
      'vastus_intermedius',
      'kalca_buyuk',
      'adduktor_magnus',
    ],
    yardimci: ['rektus_femoris', 'ic_bacak', 'kalca_orta', 'bel', 'karin_duz', 'karin_dis_oblik'],
  },
  rdl: {
    birincil: ['biceps_femoris', 'semitendinosus', 'semimembranosus', 'kalca_buyuk'],
    yardimci: ['bel', 'adduktor_magnus', 'kanat', 'onkol_on'],
  },
  hip_thrust: {
    birincil: ['kalca_buyuk', 'kalca_orta'],
    yardimci: [
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
      'adduktor_magnus',
      'vastus_lateralis',
      'vastus_medialis',
    ],
  },
  lat_pulldown: {
    birincil: ['kanat', 'teres'],
    yardimci: [
      'trapez_alt',
      'trapez_orta',
      'romboid',
      'omuz_arka',
      'biceps',
      'brachialis',
      'brachioradialis',
    ],
  },
  incline_press: {
    birincil: ['gogus_ust', 'gogus'],
    yardimci: ['omuz_on', 'triceps_uzun', 'triceps_yan', 'triceps_ic', 'serratus'],
  },
  seated_leg_curl: {
    birincil: ['biceps_femoris', 'semitendinosus', 'semimembranosus'],
    yardimci: ['baldir', 'sartorius'],
  },
  bulgarian: {
    birincil: ['kalca_buyuk', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'],
    yardimci: [
      'rektus_femoris',
      'kalca_orta',
      'adduktor_magnus',
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
    ],
    taraf: 'l',
  },
  cable_crunch: { birincil: ['karin_duz'], yardimci: ['karin_dis_oblik', 'karin_ic_oblik'] },
  seated_row: {
    birincil: ['kanat', 'trapez_orta', 'romboid'],
    yardimci: ['trapez_alt', 'teres', 'omuz_arka', 'biceps', 'brachialis', 'brachioradialis'],
  },
  shoulder_press: {
    birincil: ['omuz_on', 'omuz_yan'],
    yardimci: ['triceps_uzun', 'triceps_yan', 'triceps_ic', 'gogus_ust', 'trapez_ust', 'serratus'],
  },
  lateral_raise: { birincil: ['omuz_yan'], yardimci: ['omuz_on', 'omuz_arka', 'trapez_ust'] },
  incline_curl: { birincil: ['biceps'], yardimci: ['brachialis', 'brachioradialis'] },
  hammer_curl: { birincil: ['biceps', 'brachialis', 'brachioradialis'], yardimci: ['onkol_arka'] },
  horiz_leg_press: {
    birincil: ['vastus_lateralis', 'vastus_medialis', 'vastus_intermedius', 'kalca_buyuk'],
    yardimci: [
      'rektus_femoris',
      'adduktor_magnus',
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
    ],
  },
  hip_abduction: { birincil: ['kalca_orta', 'kalca_buyuk'], yardimci: ['tfl'] },
  'hip_abduction/ice': { birincil: ['ic_bacak', 'adduktor_magnus'], yardimci: [] },
  hanging_knee_raise: {
    birincil: ['karin_duz'],
    yardimci: [
      'karin_dis_oblik',
      'karin_ic_oblik',
      'kalca_bukucu',
      'rektus_femoris',
      'tfl',
      'onkol_on',
    ],
  },
  pullup: {
    birincil: ['kanat', 'teres'],
    yardimci: [
      'trapez_alt',
      'trapez_orta',
      'romboid',
      'omuz_arka',
      'biceps',
      'brachialis',
      'brachioradialis',
    ],
  },
  pec_deck: { birincil: ['gogus', 'gogus_ust'], yardimci: ['omuz_on', 'gogus_kucuk', 'serratus'] },
  single_arm_row: {
    birincil: ['kanat', 'teres'],
    yardimci: [
      'romboid',
      'trapez_orta',
      'trapez_alt',
      'omuz_arka',
      'biceps',
      'brachialis',
      'brachioradialis',
    ],
    taraf: 'r',
  },
  cross_trainer: {
    birincil: ['vastus_lateralis', 'vastus_medialis', 'vastus_intermedius', 'kalca_buyuk'],
    yardimci: ['rektus_femoris', 'biceps_femoris', 'semitendinosus', 'semimembranosus', 'baldir'],
  },
  bacak_savurma: {
    birincil: ['kalca_bukucu', 'kalca_buyuk'],
    yardimci: ['rektus_femoris', 'tfl', 'biceps_femoris', 'semitendinosus', 'semimembranosus'],
    taraf: 'l',
  },
  donuslu_hamle: {
    birincil: ['kalca_buyuk', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'],
    yardimci: ['adduktor_magnus', 'kalca_orta', 'karin_dis_oblik', 'karin_ic_oblik', 'romboid'],
  },
  kalca_koprusu: {
    birincil: ['kalca_buyuk'],
    yardimci: ['biceps_femoris', 'semitendinosus', 'semimembranosus', 'kalca_orta', 'karin_duz'],
  },
  hip_hinge: {
    birincil: ['kalca_buyuk', 'biceps_femoris', 'semitendinosus', 'semimembranosus'],
    yardimci: ['bel', 'adduktor_magnus'],
  },
  kedi_deve: {
    birincil: ['bel', 'karin_duz'],
    yardimci: ['serratus', 'karin_dis_oblik', 'karin_ic_oblik'],
  },
  gogus_acma: {
    birincil: ['karin_dis_oblik', 'karin_ic_oblik'],
    yardimci: ['omuz_arka', 'romboid', 'trapez_orta'],
  },
  bant_dis_rotasyon: {
    birincil: ['infraspinatus'],
    yardimci: ['omuz_arka', 'trapez_orta', 'romboid'],
  },
  kurek_sinavi: { birincil: ['serratus'], yardimci: ['gogus_kucuk', 'karin_duz', 'gogus'] },
  egimli_yuruyus: {
    birincil: ['kalca_buyuk', 'baldir', 'soleus'],
    yardimci: [
      'vastus_lateralis',
      'vastus_medialis',
      'vastus_intermedius',
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
      'tibialis',
    ],
  },
  esneme_kalca_bukucu: {
    birincil: ['kalca_bukucu', 'rektus_femoris'],
    yardimci: ['tfl', 'sartorius'],
    taraf: 'l',
  },
  esneme_arka_bacak: {
    birincil: ['biceps_femoris', 'semitendinosus', 'semimembranosus'],
    yardimci: ['baldir'],
    taraf: 'l',
  },
  esneme_kalca: { birincil: ['kalca_buyuk'], yardimci: ['kalca_orta'], taraf: 'l' },
  esneme_gogus: { birincil: ['gogus', 'gogus_ust'], yardimci: ['gogus_kucuk', 'omuz_on'] },
  esneme_kanat: { birincil: ['kanat', 'teres'], yardimci: ['triceps_uzun', 'bel'] },
  face_pull: {
    birincil: ['omuz_arka', 'trapez_orta', 'infraspinatus'],
    yardimci: ['romboid', 'trapez_alt', 'omuz_yan', 'biceps', 'brachialis'],
  },
};

export function calisanKaslar(
  metin: Pick<HareketMetni, 'id' | 'birincil' | 'yardimci'>,
): CalisanKaslar {
  const ozel = AYRINTI[metin.id];
  if (ozel) return ozel;
  if (metin.id.endsWith('/sag')) {
    const sol = calisanKaslar({ ...metin, id: metin.id.slice(0, -4) });
    return sol.taraf ? { ...sol, taraf: 'r' } : sol;
  }
  const birincil = [...new Set(metin.birincil.flatMap((g) => GRUP_KASLARI[g]))];
  const yardimci = [...new Set(metin.yardimci.flatMap((g) => GRUP_KASLARI[g]))].filter(
    (k) => !birincil.includes(k),
  );
  return { birincil, yardimci };
}

export const kasAdi = (id: KasId): string => KASLAR.find((k) => k.id === id)?.ad ?? id;
