// Saf vektor ve kuaterniyon matematigi. three'ye bagli degildir; testte ve sahnede ayni sonucu verir.
// Eksenler: Y yukari, Z karakterin onu, X karakterin solu. Birim metre ve radyan.

export type V3 = readonly [number, number, number];
/** Kuaterniyon [x, y, z, w]. */
export type Q = readonly [number, number, number, number];

export const SIFIR: V3 = [0, 0, 0];
export const BIRIM_Q: Q = [0, 0, 0, 1];

export const topla = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const cikar = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const carp = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const nokta = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const capraz = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const uzunluk = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const uzaklik = (a: V3, b: V3): number => uzunluk(cikar(a, b));

export function birim(a: V3, yedek: V3 = [0, 1, 0]): V3 {
  const u = uzunluk(a);
  return u < 1e-9 ? yedek : [a[0] / u, a[1] / u, a[2] / u];
}

export const aradeger = (a: number, b: number, t: number): number => a + (b - a) * t;
export const v3Aradeger = (a: V3, b: V3, t: number): V3 => [
  aradeger(a[0], b[0], t),
  aradeger(a[1], b[1], t),
  aradeger(a[2], b[2], t),
];

/** a'nin b'ye dik bileseni (b birim olmali). */
export const dikBilesen = (a: V3, b: V3): V3 => cikar(a, carp(b, nokta(a, b)));

/** X ekseninde aynalama: sol taraftan sag tarafi uretir. */
export const aynala = (a: V3): V3 => [-a[0], a[1], a[2]];

export function qCarp(a: Q, b: Q): Q {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export const qTers = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]];

export function qEksen(eksen: V3, aci: number): Q {
  const e = birim(eksen);
  const s = Math.sin(aci / 2);
  return [e[0] * s, e[1] * s, e[2] * s, Math.cos(aci / 2)];
}

/** Govde acisi: [one egilme (X), donme (Y), yana egilme (Z)]. Sira: once Y, sonra X, sonra Z. */
export function qAci(aci: V3): Q {
  const qx = qEksen([1, 0, 0], aci[0]);
  const qy = qEksen([0, 1, 0], aci[1]);
  const qz = qEksen([0, 0, 1], aci[2]);
  return qCarp(qCarp(qy, qx), qz);
}

export function dondur(q: Q, v: V3): V3 {
  const [x, y, z, w] = q;
  // v + 2w(q x v) + 2 q x (q x v)
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + (y * tz - z * ty),
    v[1] + w * ty + (z * tx - x * tz),
    v[2] + w * tz + (x * ty - y * tx),
  ];
}

export function qKuresel(a: Q, b: Q, t: number): Q {
  let [bx, by, bz, bw] = b;
  let cos = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (cos < 0) {
    cos = -cos;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  if (cos > 0.9995) {
    const r: Q = [
      aradeger(a[0], bx, t),
      aradeger(a[1], by, t),
      aradeger(a[2], bz, t),
      aradeger(a[3], bw, t),
    ];
    const u = Math.hypot(r[0], r[1], r[2], r[3]);
    return [r[0] / u, r[1] / u, r[2] / u, r[3] / u];
  }
  const teta = Math.acos(cos);
  const s = Math.sin(teta);
  const ka = Math.sin((1 - t) * teta) / s;
  const kb = Math.sin(t * teta) / s;
  return [a[0] * ka + bx * kb, a[1] * ka + by * kb, a[2] * ka + bz * kb, a[3] * ka + bw * kb];
}

/** Sutunlari (x, y, z) olan dik donme matrisinden kuaterniyon. */
function qMatristen(x: V3, y: V3, z: V3): Q {
  const m00 = x[0],
    m10 = x[1],
    m20 = x[2];
  const m01 = y[0],
    m11 = y[1],
    m21 = y[2];
  const m02 = z[0],
    m12 = z[1],
    m22 = z[2];
  const iz = m00 + m11 + m22;
  if (iz > 0) {
    const s = 0.5 / Math.sqrt(iz + 1);
    return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}

/** Ana ekseni `ana`, ikinci ekseni `ikinci`ye en yakin olan dik cerceve. */
export function cerceve(ana: V3, ikinci: V3): Q {
  const x = birim(ana);
  let y = dikBilesen(ikinci, x);
  if (uzunluk(y) < 1e-6) y = dikBilesen(Math.abs(x[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], x);
  y = birim(y);
  const z = capraz(x, y);
  return qMatristen(x, y, z);
}

/** Dinlenmedeki (ana0, ikinci0) cercevesini hedef (ana1, ikinci1) cercevesine goturen donme. */
export function cerceveFarki(ana0: V3, ikinci0: V3, ana1: V3, ikinci1: V3): Q {
  return qCarp(cerceve(ana1, ikinci1), qTers(cerceve(ana0, ikinci0)));
}

/** a yonunu b yonune en kisa yoldan goturen donme (eksen etrafinda burulma icermez). */
export function enKisaDonus(a: V3, b: V3): Q {
  const x = birim(a);
  const y = birim(b);
  const w = 1 + nokta(x, y);
  if (w < 1e-6)
    return qEksen(Math.abs(x[0]) < 0.9 ? capraz(x, [1, 0, 0]) : capraz(x, [0, 1, 0]), Math.PI);
  const e = capraz(x, y);
  const u = Math.hypot(e[0], e[1], e[2], w);
  return [e[0] / u, e[1] / u, e[2] / u, w / u];
}
