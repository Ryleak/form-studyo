import { describe, expect, it } from 'vitest';
import { ikiKemik } from './iskelet';
import { uzaklik } from './vektor';

describe('iki kemik IK', () => {
  it('uzuv boylarini korur ve hedefe ulasir', () => {
    const r = ikiKemik([0, 1, 0], [0.1, 0.3, 0.2], 0.45, 0.45, [0, 0, 1]);
    expect(uzaklik([0, 1, 0], r.orta)).toBeCloseTo(0.45, 6);
    expect(uzaklik(r.orta, r.uc)).toBeCloseTo(0.45, 6);
    expect(uzaklik(r.uc, [0.1, 0.3, 0.2])).toBeCloseTo(0, 6);
    expect(r.orta[2]).toBeGreaterThan(0.1); // diz kutup yonune bakar
  });
  it('ulasilamayan hedefte uzvu duz uzatir', () => {
    const r = ikiKemik([0, 1, 0], [0, -1, 0], 0.45, 0.45, [0, 0, 1]);
    expect(r.kalan).toBeGreaterThan(1);
  });
});
