// Oynatma saati: sahne her karede ilerletir, arayuz okur. Adim modunda bir sinirda durur.
export class Saat {
  t = 0;
  oynuyor = true;
  hiz = 1;
  /** Doluysa saat bu zamana gelince durur. */
  durak: number | null = null;

  ilerle(dt: number): void {
    if (!this.oynuyor) return;
    const yeni = this.t + dt * this.hiz;
    if (this.durak !== null && yeni >= this.durak) {
      this.t = this.durak;
      this.durak = null;
      this.oynuyor = false;
      return;
    }
    this.t = yeni;
  }

  /** Hedef zamana oynayarak git ve orada dur; geri yonde atlar. */
  git(hedef: number): void {
    if (hedef <= this.t) {
      this.t = Math.max(hedef, 0);
      this.durak = null;
      this.oynuyor = false;
      return;
    }
    this.durak = hedef;
    this.oynuyor = true;
  }

  /** Suren adimi hemen bitirir; art arda basilan "Sonraki" bosa gitmez. */
  adimiBitir(): void {
    if (this.durak === null) return;
    this.t = this.durak;
    this.durak = null;
  }

  sifirla(): void {
    this.t = 0;
    this.durak = null;
  }
}
