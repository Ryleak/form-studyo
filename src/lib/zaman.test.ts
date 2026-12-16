import { describe, expect, it } from 'vitest';
import type { Faz } from './hareket';
import { HAREKETLER, ISINMALAR, SOGUMALAR } from './hareketler/index';
import { nefesDolulugu, oncekiSinir, sonrakiSinir, toplamSure, zamandaDurum } from './zaman';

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
  it.each([...HAREKETLER, ...ISINMALAR, ...SOGUMALAR].map((h) => [h.id, h.fazlar] as const))(
    '%s: sonraki adim hicbir tekrarda takilmaz',
    (_, fz) => {
      let t = 0;
      for (let i = 0; i < fz.length * 20; i++) {
        expect(zamandaDurum(fz, t)).toMatchObject({
          tekrar: Math.floor(i / fz.length),
          fazIndeks: i % fz.length,
        });
        t = sonrakiSinir(fz, t);
      }
    },
  );
});

describe('nefes dolulugu', () => {
  const f = (nefes: 'in' | 'hold' | 'out', sn: number): Faz => ({
    anahtar: nefes,
    etiket: nefes,
    sn,
    bas: 'a',
    bitis: 'b',
    nefes,
    ipucu: '',
  });
  it('art arda alis tek nefestir ve tekrar sinirinda kopmaz', () => {
    const fazlar = [f('in', 1), f('hold', 3), f('out', 1), f('in', 1)];
    expect(nefesDolulugu(fazlar, 3, 0)).toBeCloseTo(0);
    expect(nefesDolulugu(fazlar, 3, 1)).toBeCloseTo(0.5);
    expect(nefesDolulugu(fazlar, 0, 0)).toBeCloseTo(0.5);
    expect(nefesDolulugu(fazlar, 0, 1)).toBeCloseTo(1);
  });
  it('tutmada onceki nefes kalir: alistan sonra dolu, veristen sonra bos', () => {
    expect(nefesDolulugu([f('in', 1), f('hold', 1), f('out', 1)], 1, 0.5)).toBe(1);
    expect(nefesDolulugu([f('out', 1), f('hold', 1), f('in', 3)], 1, 0.5)).toBe(0);
  });
});
