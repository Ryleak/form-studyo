// Anatomik model: sol yari dosyadan gelir, sag yari aynalanir; kas rengi golgelendiricide verilir.
import type * as ThreeNS from 'three';
import { KASLAR, type CalisanKaslar, type KasId } from '../veri/kaslar';
import { yol } from '../lib/yol';

type Three = typeof ThreeNS;

/** Model ile dokusu birlikte uretilir; ikisi degisince artar ki tarayici eskisini karistirmasin. */
const MODEL_SURUM = 5;

const KAS_SAYI = KASLAR.length + 1;

export interface Sporcu {
  kok: ThreeNS.Object3D;
  kemik: (ad: string) => ThreeNS.Bone | undefined;
  /** Calisan kaslari boyar; guc 0-1 fazin zorlugudur. */
  boya: (k: CalisanKaslar, guc: number) => void;
  secili: (id: KasId | null) => void;
  /** Isinin degdigi kas; tendon, kemik ya da deride null. */
  bul: (isin: ThreeNS.Raycaster) => KasId | null;
  acikTema: (acik: boolean) => void;
  birak: () => void;
}

function sagYari(
  THREE: Three,
  sol: ThreeNS.BufferGeometry,
  kemikler: readonly ThreeNS.Bone[],
): ThreeNS.BufferGeometry {
  const g = sol.clone();
  const es = kemikler.map((k) => {
    const ad = k.name.endsWith('_l')
      ? `${k.name.slice(0, -2)}_r`
      : k.name.endsWith('_r')
        ? `${k.name.slice(0, -2)}_l`
        : k.name;
    return Math.max(
      kemikler.findIndex((x) => x.name === ad),
      0,
    );
  });
  for (const ad of ['position', 'normal']) {
    const a = g.getAttribute(ad);
    for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  }
  const eklem = g.getAttribute('skinIndex');
  for (let i = 0; i < eklem.count; i++) {
    eklem.setXYZW(
      i,
      es[eklem.getX(i)] ?? 0,
      es[eklem.getY(i)] ?? 0,
      es[eklem.getZ(i)] ?? 0,
      es[eklem.getW(i)] ?? 0,
    );
  }
  const dizin = (sol.index as ThreeNS.BufferAttribute).array;
  const ters = dizin.slice();
  for (let i = 0; i < ters.length; i += 3) {
    ters[i] = dizin[i + 1] as number;
    ters[i + 1] = dizin[i] as number;
  }
  g.setIndex(new THREE.BufferAttribute(ters, 1));
  return g;
}

export async function sporcuYukle(
  THREE: Three,
  Yukleyici: typeof import('three/addons/loaders/GLTFLoader.js').GLTFLoader,
  anizotropi: number,
): Promise<Sporcu> {
  const [gltf, doku] = await Promise.all([
    new Yukleyici().loadAsync(`${yol('modeller/sporcu.glb')}?s=${MODEL_SURUM}`),
    new THREE.TextureLoader().loadAsync(`${yol('modeller/sporcu-doku.jpg')}?s=${MODEL_SURUM}`),
  ]);
  doku.flipY = false;
  doku.colorSpace = THREE.NoColorSpace;
  doku.anisotropy = anizotropi;

  const kok = gltf.scene;
  const sol = kok.getObjectByName('sporcu') as ThreeNS.SkinnedMesh;
  const vurgu = Array.from({ length: KAS_SAYI }, () => new THREE.Vector4(0, 0, 0, 0));
  const ortak = {
    uVurgu: { value: vurgu },
    uKas: { value: new THREE.Color() },
    uKiris: { value: new THREE.Color() },
    uDeri: { value: new THREE.Color() },
  };

  const mat = new THREE.MeshStandardMaterial({
    roughness: 0.52,
    metalness: 0,
    normalMap: doku,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ortak);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 _veri;
        uniform vec4 uVurgu[${KAS_SAYI}];
        varying vec4 vVurgu;
        varying vec2 vTur;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vVurgu = uVurgu[int(_veri.x + 0.5)];
        vTur = vec2(_veri.y / 255.0, _veri.z);`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uKas;
        uniform vec3 uKiris;
        uniform vec3 uDeri;
        varying vec4 vVurgu;
        varying vec2 vTur;
        float gVurgu;
        float gOyuk;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float kiris = smoothstep(0.12, 0.75, vTur.x);
        gOyuk = texture2D(normalMap, vNormalMapUv).b;
        gVurgu = vVurgu.a * (1.0 - kiris);
        vec3 taban = mix(uKas, uKiris, kiris);
        taban = mix(taban, uDeri, smoothstep(1.4, 1.6, vTur.y));
        diffuseColor.rgb = mix(taban, vVurgu.rgb, gVurgu);
        diffuseColor.rgb *= mix(0.22, 1.0, smoothstep(0.02, 0.5, gOyuk));`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `vec3 doku3 = vec3(texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0, 0.0);
        doku3.xy *= 1.25;
        doku3.z = sqrt(max(1.0 - dot(doku3.xy, doku3.xy), 0.05));
        normal = normalize(tbn * doku3);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float kenar = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5);
        totalEmissiveRadiance += vVurgu.rgb * gVurgu * (0.10 + 0.45 * kenar) * smoothstep(0.0, 0.4, gOyuk);`,
      )
      .replace(
        '#include <aomap_fragment>',
        `float ortamKapanma = smoothstep(0.0, 0.62, gOyuk);
        reflectedLight.indirectDiffuse *= ortamKapanma;
        reflectedLight.directSpecular *= ortamKapanma;`,
      );
  };
  sol.material = mat;
  const sag = new THREE.SkinnedMesh(sagYari(THREE, sol.geometry, sol.skeleton.bones), mat);
  sag.bind(sol.skeleton, sol.bindMatrix);
  (sol.parent as ThreeNS.Object3D).add(sag);
  for (const m of [sol, sag]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
  }

  const sira = new Map<KasId, number>(KASLAR.map((k, i) => [k.id, i + 1]));
  const BIRINCIL = new THREE.Color(0xd81f2a);
  const YARDIMCI = new THREE.Color(0xf08a1c);
  const SECILI = new THREE.Color(0x2f9bff);
  let seciliId: KasId | null = null;
  const yaz = (id: KasId, renk: ThreeNS.Color, g: number) =>
    vurgu[sira.get(id) ?? 0]?.set(renk.r, renk.g, renk.b, g);

  return {
    kok,
    kemik: (ad) => kok.getObjectByName(ad) as ThreeNS.Bone | undefined,
    boya: (k, guc) => {
      for (const v of vurgu) v.set(0, 0, 0, 0);
      for (const id of k.yardimci) yaz(id, YARDIMCI, 0.5 + 0.35 * guc);
      for (const id of k.birincil) yaz(id, BIRINCIL, 0.62 + 0.38 * guc);
      if (seciliId) yaz(seciliId, SECILI, 0.9);
    },
    secili: (id) => {
      seciliId = id;
    },
    bul: (isin) => {
      for (const m of [sol, sag]) {
        m.computeBoundingSphere();
        m.computeBoundingBox();
      }
      const v = isin.intersectObjects([sol, sag], false)[0];
      if (!v?.face) return null;
      const veri = (v.object as ThreeNS.Mesh).geometry.getAttribute('_veri');
      return KASLAR[veri.getX(v.face.a) - 1]?.id ?? null;
    },
    acikTema: (acik) => {
      ortak.uKas.value.set(acik ? 0xb9b1aa : 0xa8a19b);
      ortak.uKiris.value.set(acik ? 0xe9e4da : 0xd9d4ca);
      ortak.uDeri.value.set(acik ? 0xc9c3bc : 0xb9b4ae);
    },
    birak: () => {
      sol.geometry.dispose();
      sag.geometry.dispose();
      mat.dispose();
      doku.dispose();
    },
  };
}
