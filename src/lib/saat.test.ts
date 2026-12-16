import { describe, expect, it } from 'vitest';
import { Saat } from './saat';

describe('saat', () => {
  it('hizla ilerler ve durakta durur', () => {
    const s = new Saat();
    s.hiz = 0.5;
    s.git(1);
    s.ilerle(1);
    expect(s.t).toBe(0.5);
    s.ilerle(5);
    expect(s.t).toBe(1);
    expect(s.oynuyor).toBe(false);
  });
  it('suren adim yeni adim istenince hemen biter', () => {
    const s = new Saat();
    s.git(1);
    s.ilerle(0.2);
    s.adimiBitir();
    expect(s.t).toBe(1);
    s.git(3);
    s.ilerle(5);
    expect(s.t).toBe(3);
  });
  it('geri hedefe atlar ve durur', () => {
    const s = new Saat();
    s.t = 3;
    s.git(1);
    expect(s.t).toBe(1);
    expect(s.oynuyor).toBe(false);
  });
});
