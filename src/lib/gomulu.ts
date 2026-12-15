// life-app icinde cerceve olarak acilma (ADR-0006): `?gomulu=acik` ya da `?gomulu=koyu`.
export type GomuluTema = 'acik' | 'koyu';

export const HAREKET_ILETISI = 'form-studyo:hareket';

/** Gomulu degilse ya da deger taninmiyorsa null; sayfa tek basina acilmis gibi davranir. */
export function gomuluTema(arama: string): GomuluTema | null {
  const t = new URLSearchParams(arama).get('gomulu');
  return t === 'acik' || t === 'koyu' ? t : null;
}
