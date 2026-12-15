import { describe, expect, it } from 'vitest';
import { HAREKET_METINLERI } from './hareketMetin';
import { KASLAR, calisanKaslar, kasAdi } from './kaslar';

describe('calisan kaslar', () => {
  it('her hareketin en az bir ana kasi var; ana ve yardimci kesismez', () => {
    for (const h of HAREKET_METINLERI) {
      const { birincil, yardimci } = calisanKaslar(h);
      expect(birincil.length, h.id).toBeGreaterThan(0);
      for (const k of yardimci) expect(birincil, h.id).not.toContain(k);
    }
  });
  it('model 47 kas tasir ve hepsinin adi var', () => {
    expect(KASLAR).toHaveLength(47);
    for (const k of KASLAR) expect(kasAdi(k.id).length).toBeGreaterThan(2);
  });
});
