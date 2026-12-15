// Gorunum tercihleri: yalniz bu cihazda, `form-studyo:` onekli anahtarda (ADR-0002).
export interface Tercih {
  tema: 'acik' | 'koyu' | 'sistem';
  hiz: number;
  otoDon: boolean;
  iz: boolean;
  /** Baslangic ve bitis pozunun yari saydam golgesi. */
  golge: boolean;
}

export const TERCIH_ANAHTARI = 'form-studyo:tercih';
export const VARSAYILAN: Tercih = { tema: 'sistem', hiz: 1, otoDon: false, iz: true, golge: false };

export function tercihCoz(ham: string | null): Tercih {
  if (!ham) return VARSAYILAN;
  try {
    const v = JSON.parse(ham) as Partial<Tercih>;
    return {
      tema: v.tema === 'acik' || v.tema === 'koyu' ? v.tema : 'sistem',
      hiz: v.hiz === 0.5 || v.hiz === 0.25 ? v.hiz : 1,
      otoDon: v.otoDon === true,
      iz: v.iz !== false,
      golge: v.golge === true,
    };
  } catch {
    return VARSAYILAN;
  }
}

export function tercihOku(): Tercih {
  try {
    return tercihCoz(localStorage.getItem(TERCIH_ANAHTARI));
  } catch {
    return VARSAYILAN;
  }
}

export function tercihYaz(t: Tercih): void {
  try {
    localStorage.setItem(TERCIH_ANAHTARI, JSON.stringify(t));
  } catch {
    // Gizli pencere vb.: tercih saklanmaz, uygulama calisir.
  }
}
