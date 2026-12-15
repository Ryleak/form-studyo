import { describe, expect, it } from 'vitest';
import { fazParametresi } from '../hareket';
import { coz } from '../iskelet';
import { DINLENME_ORNEK } from '../dinlenme';
import { type V3, birim, cikar, nokta, uzaklik } from '../vektor';
import { ANIMASYONLAR, HAREKETLER, hareketBul, hashtenKimlik } from './index';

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
  it('hash yalniz bilinen kimligi kabul eder', () => {
    expect(hashtenKimlik('#rdl')).toBe('rdl');
    expect(hashtenKimlik('#<script>')).toBe('');
    expect(hashtenKimlik('')).toBe('');
  });
});

const aci = (a: V3, b: V3) =>
  (Math.acos(Math.max(-1, Math.min(1, nokta(birim(a), birim(b))))) * 180) / Math.PI;

describe.each(Object.values(ANIMASYONLAR))('$id animasyonu', (anim) => {
  it('bilek kirilmaz: avuc on kolun devaminda kalir', () => {
    for (const f of hareketBul(anim.id)?.fazlar ?? []) {
      for (const oran of [0, 0.5, 1]) {
        const c = coz(anim.poz(fazParametresi(anim, f, oran), DINLENME_ORNEK), DINLENME_ORNEK);
        const onKol = cikar(c.eklem.hand_l, c.eklem.lowerarm_l);
        expect(aci(onKol, cikar(c.avuc.l, c.eklem.hand_l))).toBeLessThan(40);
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
        expect(c.kalan.el.l).toBeLessThan(0.01);
        expect(c.kalan.el.r).toBeLessThan(0.01);
        ilk ??= { l: c.eklem.foot_l, r: c.eklem.foot_r };
        expect(uzaklik(c.eklem.foot_l, ilk.l)).toBeLessThan(0.002);
        expect(uzaklik(c.eklem.foot_r, ilk.r)).toBeLessThan(0.002);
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
});
