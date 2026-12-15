import { describe, expect, it } from 'vitest';
import { gomuluTema } from './gomulu';

describe('gomulu kip', () => {
  it('yalniz bilinen temada acilir', () => {
    expect(gomuluTema('?gomulu=koyu')).toBe('koyu');
    expect(gomuluTema('?gomulu=acik')).toBe('acik');
    expect(gomuluTema('?gomulu=mor')).toBeNull();
    expect(gomuluTema('')).toBeNull();
  });
});
