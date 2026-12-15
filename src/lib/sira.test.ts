import { describe, expect, it } from 'vitest';
import { SIRALAR } from '../veri/isinmaMetin';
import { HAREKETLER, animasyonBul, hareketBul, hashtenKimlik, hashtenSira } from './hareketler';
import { adimAdi, kalanYazi } from './sira';
import { toplamSure } from './zaman';

describe.each(SIRALAR)('$id', (sira) => {
  it('her adimin metni ve animasyonu var; adim tam tekrarda biter', () => {
    for (const a of sira.adimlar) {
      const m = hareketBul(a.id);
      expect(animasyonBul(a.id), a.id).toBeDefined();
      if (!m) throw new Error(a.id);
      const tekrar = a.sn / toplamSure(m.fazlar);
      if (a.sn < 120) expect(Math.abs(tekrar - Math.round(tekrar)), a.id).toBeLessThan(0.001);
    }
  });
  it('adi yazilan sure toplamla tutar', () => {
    const dk = sira.adimlar.reduce((t, a) => t + a.sn, 0) / 60;
    expect(sira.ad).toContain(`${Math.round(dk)} dk`);
    expect(Math.abs(dk - Math.round(dk))).toBeLessThan(0.2);
  });
  it('iki yanli adimda iki yan esit surer', () => {
    for (const a of sira.adimlar.filter((x) => x.id.endsWith('/sag')))
      expect(sira.adimlar.find((x) => `${x.id}/sag` === a.id)?.sn).toBe(a.sn);
  });
});

it('sira adresi hareket adresiyle karismaz', () => {
  expect(hashtenSira('#sira_alt_isinma')?.adimlar[0]?.id).toBe('cross_trainer');
  expect(hashtenSira('#rdl')).toBeUndefined();
  for (const s of SIRALAR) {
    expect(hashtenKimlik(`#${s.id}`)).toBe('');
    expect(HAREKETLER.some((h) => h.id === s.id)).toBe(false);
  }
});
it('kalan sure ve yan adi', () => {
  const s = hashtenSira('#sira_alt_isinma');
  if (!s) throw new Error('sira yok');
  expect(kalanYazi(s, 0, 54.5)).toBe('4:06');
  expect(kalanYazi(s, 0, 999)).toBe('0:00');
  expect(adimAdi('bacak_savurma/sag')).toBe('Bacak Savurma · Sağ yan');
});
