import { describe, expect, it } from 'vitest';
import type { Faz } from './hareket';
import { oncekiSinir, sonrakiSinir, toplamSure, zamandaDurum } from './zaman';

const f = (sn: number): Faz => ({
  anahtar: 'x',
  etiket: 'X',
  sn,
  bas: 'a',
  bitis: 'b',
  nefes: 'in',
  ipucu: '',
});
const fazlar = [f(1), f(3), f(1.5)];

describe('zaman cizelgesi', () => {
  it('toplam sure fazlarin toplamidir', () => expect(toplamSure(fazlar)).toBe(5.5));
  it('faz ve oran dogru bulunur', () => {
    expect(zamandaDurum(fazlar, 0.5)).toMatchObject({ tekrar: 0, fazIndeks: 0, oran: 0.5 });
    expect(zamandaDurum(fazlar, 2.5)).toMatchObject({ fazIndeks: 1, oran: 0.5, kalan: 1.5 });
    expect(zamandaDurum(fazlar, 6)).toMatchObject({ tekrar: 1, fazIndeks: 0 });
  });
  it('adim adim sinirlar', () => {
    expect(sonrakiSinir(fazlar, 0.2)).toBe(1);
    expect(sonrakiSinir(fazlar, 4.2)).toBe(5.5);
    expect(oncekiSinir(fazlar, 2)).toBe(1);
    expect(oncekiSinir(fazlar, 1)).toBe(0);
  });
});
