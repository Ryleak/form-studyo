import { describe, expect, it } from 'vitest';
import { TERCIH_ANAHTARI, VARSAYILAN, tercihCoz } from './tercih';

describe('tercih', () => {
  it('anahtar uygulama onekini tasir', () =>
    expect(TERCIH_ANAHTARI.startsWith('form-studyo:')).toBe(true));
  it('bozuk ya da bilinmeyen deger varsayilana doner', () => {
    expect(tercihCoz('{bozuk')).toEqual(VARSAYILAN);
    expect(tercihCoz('{"tema":"mor","hiz":9}')).toEqual(VARSAYILAN);
    expect(tercihCoz('{"tema":"koyu","hiz":0.5,"otoDon":true,"iz":false}')).toEqual({
      tema: 'koyu',
      hiz: 0.5,
      otoDon: true,
      iz: false,
      golge: false,
    });
  });
});
