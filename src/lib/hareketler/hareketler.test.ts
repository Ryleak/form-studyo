import { describe, expect, it } from 'vitest';
import { fazParametresi } from '../hareket';
import { type Cozum, type Poz, coz } from '../iskelet';
import { DINLENME_ORNEK } from '../dinlenme';
import { type V3, birim, cikar, nokta, uzaklik } from '../vektor';
import {
  ANIMASYONLAR,
  EK_ANIMASYONLAR,
  HAREKETLER,
  ISINMALAR,
  SOGUMALAR,
  YON_ANIMASYONLARI,
  anaKimlik,
  hareketBul,
  hashtenKimlik,
  yonler,
} from './index';

// life-app HAREKETLER_3D kimlikleri (ADR-0004): degisirse bu test kirilir.
const LIFE_APP_KIMLIKLERI = [
  'seated_leg_curl',
  'deep_squat',
  'hip_thrust',
  'bulgarian',
  'leg_extension',
  'calf_raise',
  'cable_crunch',
  'incline_press',
  'seated_row',
  'lat_pulldown',
  'shoulder_press',
  'lateral_raise',
  'overhead_triceps',
  'incline_curl',
  'rdl',
  'horiz_leg_press',
  'hip_abduction',
  'hanging_knee_raise',
  'pullup',
  'pec_deck',
  'single_arm_row',
  'face_pull',
  'rope_pushdown',
  'hammer_curl',
];

describe('hareket kimlikleri', () => {
  it('life-app ile ayni 24 kimlik', () => {
    expect(HAREKETLER.map((h) => h.id)).toEqual(LIFE_APP_KIMLIKLERI);
  });
  it('her hareketin animasyonu var', () => {
    expect(Object.keys(ANIMASYONLAR).sort()).toEqual([...LIFE_APP_KIMLIKLERI].sort());
  });
  it('isinma ve soguma kimlikleri life-app kimlikleriyle cakismaz, hepsinin animasyonu var', () => {
    const ekler = [...ISINMALAR, ...SOGUMALAR].map((h) => h.id);
    expect(ekler).toHaveLength(15);
    expect(Object.keys(EK_ANIMASYONLAR).sort()).toEqual([...ekler].sort());
    for (const id of ekler) expect(LIFE_APP_KIMLIKLERI).not.toContain(id);
  });
  it('hash yalniz bilinen kimligi kabul eder', () => {
    expect(hashtenKimlik('#rdl')).toBe('rdl');
    expect(hashtenKimlik('#<script>')).toBe('');
    expect(hashtenKimlik('')).toBe('');
  });
  it('ters yon kendi adresinde acilir, ana kimligi life-app kimligidir', () => {
    expect(hashtenKimlik('#hip_abduction/ice')).toBe('hip_abduction/ice');
    expect(hashtenKimlik('#hip_abduction/yok')).toBe('');
    expect(anaKimlik('hip_abduction/ice')).toBe('hip_abduction');
    expect(yonler('hip_abduction/ice').map((y) => y.id)).toEqual([
      'hip_abduction',
      'hip_abduction/ice',
    ]);
    expect(yonler('rdl')).toEqual([]);
    for (const id of Object.keys(YON_ANIMASYONLARI))
      expect([...LIFE_APP_KIMLIKLERI, ...Object.keys(EK_ANIMASYONLAR)]).toContain(anaKimlik(id));
  });
});

const aci = (a: V3, b: V3) =>
  (Math.acos(Math.max(-1, Math.min(1, nokta(birim(a), birim(b))))) * 180) / Math.PI;

describe.each([
  ...Object.values(ANIMASYONLAR),
  ...Object.values(EK_ANIMASYONLAR),
  ...Object.values(YON_ANIMASYONLARI),
])('$id animasyonu', (anim) => {
  it('bilek kirilmaz: avuc on kolun devaminda kalir', () => {
    for (const f of hareketBul(anim.id)?.fazlar ?? []) {
      for (const oran of [0, 0.5, 1]) {
        const poz = anim.poz(fazParametresi(anim, f, oran), DINLENME_ORNEK);
        const c = coz(poz, DINLENME_ORNEK);
        for (const t of ['l', 'r'] as const) {
          if (poz.kavramaEl?.[t] === 0) continue; // sehpaya dayanan acik el
          const onKol = cikar(c.eklem[`hand_${t}`], c.eklem[`lowerarm_${t}`]);
          expect(aci(onKol, cikar(c.avuc[t], c.eklem[`hand_${t}`])), t).toBeLessThan(45);
        }
      }
    }
  });
  const metin = hareketBul(anim.id);
  it('metni ve butun faz pozlari var', () => {
    expect(metin).toBeDefined();
    for (const f of metin?.fazlar ?? []) {
      expect(anim.anahtarPozlar[f.bas]).toBeDefined();
      expect(anim.anahtarPozlar[f.bitis]).toBeDefined();
    }
  });
  it('ayaklar yerde sabit, eller ve ayaklar hedefe ulasir', () => {
    const fazlar = metin?.fazlar ?? [];
    let ilk: Record<'l' | 'r', readonly [number, number, number]> | null = null;
    for (const f of fazlar) {
      for (const oran of [0, 0.25, 0.5, 0.75, 1]) {
        const c = coz(anim.poz(fazParametresi(anim, f, oran), DINLENME_ORNEK), DINLENME_ORNEK);
        expect(c.kalan.ayak.l).toBeLessThan(0.005);
        expect(c.kalan.ayak.r).toBeLessThan(0.005);
        expect(c.kalan.el.l).toBeLessThan(0.01);
        expect(c.kalan.el.r).toBeLessThan(0.01);
        ilk ??= { l: c.eklem.foot_l, r: c.eklem.foot_r };
        if (anim.ayakSabit !== false) {
          expect(uzaklik(c.eklem.foot_l, ilk.l)).toBeLessThan(0.002);
          expect(uzaklik(c.eklem.foot_r, ilk.r)).toBeLessThan(0.002);
        }
        // Hicbir eklem yerin altina girmez
        for (const p of Object.values(c.eklem)) expect(p[1]).toBeGreaterThan(-0.01);
      }
    }
  });
});

describe('poz ayrintilari', () => {
  it('rdl: ayakta kalca ayak bileginin ustunde, bar yolu dikeye yakin', () => {
    const anim = ANIMASYONLAR.rdl;
    if (!anim) throw new Error('rdl yok');
    const noktalar = [anim.anahtarPozlar.top, anim.anahtarPozlar.bot].map((p) =>
      coz(anim.poz(p ?? {}, DINLENME_ORNEK), DINLENME_ORNEK),
    );
    expect(Math.abs(noktalar[0]?.eklem.thigh_l[2] ?? 1)).toBeLessThan(0.06);
    expect(Math.abs((noktalar[0]?.avuc.l[2] ?? 1) - (noktalar[1]?.avuc.l[2] ?? 0))).toBeLessThan(
      0.1,
    );
  });
  it('incline press: ustte dambil omzun ustunde, altta on kol dikey', () => {
    const anim = ANIMASYONLAR.incline_press;
    if (!anim) throw new Error('incline_press yok');
    const ust = coz(anim.poz({ t: 0 }, DINLENME_ORNEK), DINLENME_ORNEK);
    const alt = coz(anim.poz({ t: 1 }, DINLENME_ORNEK), DINLENME_ORNEK);
    expect(Math.abs(ust.avuc.l[2] - ust.eklem.upperarm_l[2])).toBeLessThan(0.06);
    expect(aci(cikar(alt.eklem.hand_l, alt.eklem.lowerarm_l), [0, 1, 0])).toBeLessThan(12);
  });

  const cozum = (id: string, anahtar: string) => {
    const anim = ANIMASYONLAR[id];
    const par = anim?.anahtarPozlar[anahtar];
    if (!anim || !par) throw new Error(`${id}/${anahtar} yok`);
    return coz(anim.poz(par, DINLENME_ORNEK), DINLENME_ORNEK);
  };
  const dizAcisi = (c: Cozum) =>
    aci(cikar(c.eklem.calf_l, c.eklem.thigh_l), cikar(c.eklem.foot_l, c.eklem.calf_l));

  it('dirsegin sabit kaldigi hareketlerde dirsek yerinden oynamaz', () => {
    for (const [id, a, b] of [
      ['hammer_curl', 'down', 'up'],
      ['incline_curl', 'down', 'up'],
      ['rope_pushdown', 'up', 'down'],
      ['overhead_triceps', 'stretch', 'ext'],
    ] as const) {
      const kay = uzaklik(cozum(id, a).eklem.lowerarm_l, cozum(id, b).eklem.lowerarm_l);
      expect(kay, id).toBeLessThan(0.02);
    }
  });
  it('leg extension tam acilir, leg curl 100 dereceden fazla bukulur', () => {
    expect(dizAcisi(cozum('leg_extension', 'top'))).toBeLessThan(10);
    expect(dizAcisi(cozum('seated_leg_curl', 'curled'))).toBeGreaterThan(100);
  });
  it('calf raise: altta topuk parmak kokunden asagi, ustte yukari', () => {
    const fark = (c: Cozum) => c.eklem.foot_l[1] - c.eklem.ball_l[1];
    expect(fark(cozum('calf_raise', 'bot'))).toBeLessThan(fark(cozum('calf_raise', 'top')) - 0.08);
  });
  it('lateral raise: ustte el omuz hizasinda, gecmez', () => {
    const c = cozum('lateral_raise', 'up');
    expect(Math.abs(c.eklem.hand_l[1] - c.eklem.upperarm_l[1])).toBeLessThan(0.08);
  });
  it('cable crunch: kalca sabit, govde yuvarlanir', () => {
    const a = cozum('cable_crunch', 'open');
    const b = cozum('cable_crunch', 'flex');
    expect(uzaklik(a.eklem.thigh_l, b.eklem.thigh_l)).toBeLessThan(0.005);
    expect(a.eklem.neck_01[1] - b.eklem.neck_01[1]).toBeGreaterThan(0.3);
  });
  it('asili diz cekme: diz kalcanin ustune, legen yukari kivrilir', () => {
    const c = cozum('hanging_knee_raise', 'tuck');
    expect(c.eklem.calf_l[1]).toBeGreaterThan(c.eklem.thigh_l[1] + 0.25);
  });
  it('abduction disa acar, adduction ice kapatir', () => {
    const diz = (id: string, uc: 'bas' | 'bitis') => {
      const faz = hareketBul(id)?.fazlar[0];
      const anim = ANIMASYONLAR[id] ?? YON_ANIMASYONLARI[id];
      if (!faz || !anim) throw new Error(`${id} yok`);
      const par = anim.anahtarPozlar[faz[uc]] ?? {};
      return coz(anim.poz(par, DINLENME_ORNEK), DINLENME_ORNEK).eklem.calf_l[0];
    };
    expect(diz('hip_abduction', 'bitis') - diz('hip_abduction', 'bas')).toBeGreaterThan(0.15);
    expect(diz('hip_abduction/ice', 'bas') - diz('hip_abduction/ice', 'bitis')).toBeGreaterThan(
      0.15,
    );
  });
  it('abduction makinesi: bacak acikken uyluk eli yutmaz', () => {
    for (const id of ['hip_abduction', 'hip_abduction/ice']) {
      const anim = ANIMASYONLAR[id] ?? YON_ANIMASYONLARI[id];
      const c = coz(
        anim?.poz(anim.anahtarPozlar.wide ?? {}, DINLENME_ORNEK) as Poz,
        DINLENME_ORNEK,
      );
      const uyluk = birim(cikar(c.eklem.calf_l, c.eklem.thigh_l));
      const el = cikar(c.avuc.l, c.eklem.thigh_l);
      const boyunca = nokta(el, uyluk);
      const dik = Math.sqrt(nokta(el, el) - boyunca * boyunca);
      expect(dik, id).toBeGreaterThan(0.13);
    }
  });
  it('yuruyus: ayak banda girmez, her an en az bir ayak basar, dongu bastan baglanir', () => {
    const anim = EK_ANIMASYONLAR.egimli_yuruyus;
    if (!anim) throw new Error('egimli_yuruyus yok');
    const an = (a: number) => coz(anim.poz({ a }, DINLENME_ORNEK), DINLENME_ORNEK);
    const yukseklik = (p: V3) => p[1] - (0.16 + p[2] * 0.08);
    for (let i = 0; i < 48; i++) {
      const c = an((i / 48) * 2 * Math.PI);
      const l = yukseklik(c.eklem.ball_l);
      const r = yukseklik(c.eklem.ball_r);
      expect(Math.min(l, r), `${i}`).toBeGreaterThan(-0.005);
      expect(Math.min(l, r), `${i}`).toBeLessThan(0.035);
      expect(c.kalan.ayak.l, `${i}`).toBeLessThan(0.005);
    }
    expect(uzaklik(an(0).eklem.foot_l, an(4 * Math.PI).eklem.foot_l)).toBeLessThan(0.001);
  });
  it('yerde duran diz ve omuz yerinden oynamaz', () => {
    const fark = (id: string, a: string, b: string, e: 'calf_l' | 'foot_l') => {
      const anim = EK_ANIMASYONLAR[id];
      const c = [a, b].map((k) =>
        coz(anim?.poz(anim.anahtarPozlar[k] ?? {}, DINLENME_ORNEK) as Poz, DINLENME_ORNEK),
      );
      return uzaklik((c[0] as Cozum).eklem[e], (c[1] as Cozum).eklem[e]);
    };
    expect(fark('kedi_deve', 'deve', 'kedi', 'calf_l')).toBeLessThan(0.01);
    expect(fark('esneme_kalca_bukucu', 'bas', 'gergin', 'calf_l')).toBeLessThan(0.01);
    expect(fark('esneme_kanat', 'bas', 'gergin', 'calf_l')).toBeLessThan(0.03);
  });
  it('pull-up: altta kol acik, ustte omuz bara yakin', () => {
    const a = cozum('pullup', 'low');
    const b = cozum('pullup', 'high');
    expect(a.avuc.l[1] - a.eklem.upperarm_l[1]).toBeGreaterThan(0.5);
    expect(b.avuc.l[1] - b.eklem.upperarm_l[1]).toBeLessThan(0.15);
    expect(uzaklik(a.avuc.l, b.avuc.l)).toBeLessThan(0.01);
  });
});
