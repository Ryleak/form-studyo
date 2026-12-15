import { useEffect, useRef, useState } from 'preact/hooks';
import type * as ThreeNS from 'three';
import type { EkipmanParcasi, HareketAnimasyonu, HareketMetni, KasGrubu } from '../lib/hareket';
import { fazParametresi } from '../lib/hareket';
import {
  COZULEN_KEMIKLER,
  DINLENME_NOKTALARI,
  type Cozum,
  type Dinlenme,
  type DinlenmeNoktasi,
  coz,
} from '../lib/iskelet';
import type { Saat } from '../lib/saat';
import type { Q, V3 } from '../lib/vektor';
import { toplamSure, zamandaDurum } from '../lib/zaman';
import { yol } from '../lib/yol';

export type KameraAcisi = 'capraz' | 'yan' | 'on' | 'arka';

export interface SahneOzellik {
  metin: HareketMetni;
  anim: HareketAnimasyonu;
  saat: Saat;
  kameraAcisi: KameraAcisi;
  kameraTetik: number;
  otoDon: boolean;
  iz: boolean;
  tema: string;
}

const KAS_MALZEME: Readonly<Record<KasGrubu, readonly string[]>> = {
  chest: ['M_Muscle_chest'],
  back: ['M_Muscle_lats', 'M_Muscle_upperBack', 'M_Muscle_lowerBack'],
  delts: ['M_Muscle_frontDelts', 'M_Muscle_sideDelts', 'M_Muscle_rearDelts'],
  biceps: ['M_Muscle_biceps', 'M_Muscle_forearms'],
  triceps: ['M_Muscle_triceps'],
  abs: ['M_Muscle_abs', 'M_Muscle_obliques'],
  glutes: ['M_Muscle_glutes', 'M_Muscle_gluteMedius', 'M_Shorts_glutes', 'M_Shorts_abductors'],
  quads: ['M_Muscle_quads', 'M_Shorts_quads'],
  hamstrings: ['M_Muscle_hamstrings', 'M_Shorts_hams'],
  adductors: ['M_Muscle_adductors', 'M_Shorts_adductors'],
  calves: ['M_Muscle_calves'],
};

const PARMAKLAR = ['index', 'middle', 'ring', 'pinky'] as const;

/** CSS degiskeninden renk (sahne rengi tema ile degisir). */
function cssRenk(ad: string, yedek: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
  return v || yedek;
}

export default function Sahne(p: SahneOzellik) {
  const kapRef = useRef<HTMLDivElement | null>(null);
  const tuvalRef = useRef<HTMLCanvasElement | null>(null);
  const durum = useRef(p);
  durum.current = p;
  const kontrol = useRef<{
    hareketKur: () => void;
    kamera: () => void;
    tema: () => void;
  } | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    const tuval = tuvalRef.current;
    const kap = kapRef.current;
    if (!tuval || !kap) return;
    let iptal = false;
    let kare = 0;
    let temizle: (() => void) | null = null;

    const kur = async () => {
      try {
        const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/controls/OrbitControls.js'),
        ]);
        if (iptal) return;
        const q3 = (q: Q) => new THREE.Quaternion(q[0], q[1], q[2], q[3]);
        const v3 = (v: V3) => new THREE.Vector3(v[0], v[1], v[2]);

        const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);
        const controls = new OrbitControls(camera, tuval);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.minDistance = 1.2;
        controls.maxDistance = 7;
        controls.enablePan = false;
        controls.autoRotateSpeed = 1.4;

        scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.1));
        const anaIsik = new THREE.DirectionalLight(0xffffff, 2.0);
        anaIsik.position.set(2.5, 5, 3.5);
        anaIsik.castShadow = true;
        anaIsik.shadow.mapSize.set(2048, 2048);
        const g = 2.2;
        Object.assign(anaIsik.shadow.camera, {
          left: -g,
          right: g,
          top: g,
          bottom: -g,
          near: 1,
          far: 14,
        });
        anaIsik.shadow.bias = -0.0005;
        scene.add(anaIsik);
        const arkaIsik = new THREE.DirectionalLight(0xdbe4ff, 0.9);
        arkaIsik.position.set(-3, 3, -3);
        scene.add(arkaIsik);

        // Zemin: golge alan duz alan ve olcu halkalari
        const zeminMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.95 });
        const zemin = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), zeminMat);
        zemin.rotation.x = -Math.PI / 2;
        zemin.receiveShadow = true;
        scene.add(zemin);
        const izgara = new THREE.PolarGridHelper(2.4, 8, 6, 64, 0x55555f, 0x3a3a42);
        izgara.position.y = 0.002;
        scene.add(izgara);

        // Model
        const gltf = await new GLTFLoader().loadAsync(yol('modeller/sporcu.glb'));
        if (iptal) return;
        const model = gltf.scene;
        scene.add(model);
        model.updateMatrixWorld(true);
        const kemik = (ad: string) => model.getObjectByName(ad) as ThreeNS.Bone | undefined;
        const kas = new Map<string, ThreeNS.MeshStandardMaterial>();
        const kasRenk = new Map<string, ThreeNS.Color>();
        model.traverse((o) => {
          const m = o as ThreeNS.SkinnedMesh;
          if (!m.isMesh) return;
          m.castShadow = true;
          m.receiveShadow = true;
          m.frustumCulled = false;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mat of mats) {
            const sm = mat as ThreeNS.MeshStandardMaterial;
            if (sm.name.startsWith('M_Muscle_') || sm.name.startsWith('M_Shorts_')) {
              kas.set(sm.name, sm);
              kasRenk.set(sm.name, sm.color.clone());
            }
          }
        });

        const dinlenmeKayit: Partial<Record<DinlenmeNoktasi, V3>> = {};
        for (const ad of DINLENME_NOKTALARI) {
          const b = kemik(ad);
          if (!b) throw new Error(`Modelde ${ad} kemigi yok`);
          const w = b.getWorldPosition(new THREE.Vector3());
          dinlenmeKayit[ad] = [w.x, w.y, w.z];
        }
        const dinlenme = dinlenmeKayit as Dinlenme;
        const kemikler = new Map<string, ThreeNS.Bone>();
        const dinlenmeQ = new Map<string, ThreeNS.Quaternion>();
        for (const ad of COZULEN_KEMIKLER) {
          const b = kemik(ad) as ThreeNS.Bone;
          kemikler.set(ad, b);
          dinlenmeQ.set(ad, b.getWorldQuaternion(new THREE.Quaternion()));
        }
        const pelvis = kemikler.get('pelvis') as ThreeNS.Bone;
        const pelvisEbeveyn = pelvis.parent as ThreeNS.Object3D;
        const pelvisEbeveynQ = pelvisEbeveyn.getWorldQuaternion(new THREE.Quaternion());

        // Parmaklar: dinlenmedeki yerel donme + avuc yan ekseni etrafinda bukulme
        const parmakKemikleri: {
          b: ThreeNS.Bone;
          q0: ThreeNS.Quaternion;
          eksen: ThreeNS.Vector3;
          aci: number;
        }[] = [];
        for (const t of ['l', 'r'] as const) {
          const yan = v3(dinlenme[`index_01_${t}`])
            .sub(v3(dinlenme[`pinky_01_${t}`]))
            .normalize();
          const isaret = t === 'l' ? -1 : 1;
          for (const ad of PARMAKLAR) {
            for (let i = 1; i <= 3; i++) {
              const b = kemik(`${ad}_0${i}_${t}`);
              if (!b) continue;
              const wq = b.getWorldQuaternion(new THREE.Quaternion());
              parmakKemikleri.push({
                b,
                q0: b.quaternion.clone(),
                eksen: yan.clone().applyQuaternion(wq.invert()).normalize(),
                aci: isaret * (i === 1 ? 1.0 : 1.2),
              });
            }
          }
          for (let i = 1; i <= 3; i++) {
            const b = kemik(`thumb_0${i}_${t}`);
            if (!b) continue;
            const wq = b.getWorldQuaternion(new THREE.Quaternion());
            parmakKemikleri.push({
              b,
              q0: b.quaternion.clone(),
              eksen: yan.clone().applyQuaternion(wq.invert()).normalize(),
              aci: isaret * 0.35,
            });
          }
        }

        const dunyaQ = new Map<string, ThreeNS.Quaternion>();
        const gecici = new THREE.Quaternion();
        const pozUygula = (c: Cozum, kavrama: number) => {
          dunyaQ.clear();
          for (const ad of COZULEN_KEMIKLER) {
            const b = kemikler.get(ad) as ThreeNS.Bone;
            const yeni = q3(c.donus[ad]).multiply(dinlenmeQ.get(ad) as ThreeNS.Quaternion);
            dunyaQ.set(ad, yeni);
            const ebeveynQ =
              ad === 'pelvis'
                ? pelvisEbeveynQ
                : (dunyaQ.get((b.parent as ThreeNS.Object3D).name) ?? pelvisEbeveynQ);
            b.quaternion.copy(gecici.copy(ebeveynQ).invert().multiply(yeni));
          }
          pelvisEbeveyn.updateMatrixWorld(true);
          pelvis.position.copy(pelvisEbeveyn.worldToLocal(v3(c.legen)));
          for (const pk of parmakKemikleri) {
            pk.b.quaternion
              .copy(pk.q0)
              .multiply(gecici.setFromAxisAngle(pk.eksen, pk.aci * kavrama));
          }
          model.updateMatrixWorld(true);
        };

        // Malzemeler
        const metal = new THREE.MeshStandardMaterial({
          color: 0xb8bcc4,
          metalness: 0.85,
          roughness: 0.3,
        });
        // Makine kasasi yari saydam: hareketi her acidan gormeyi engellemesin.
        const kasaMat = new THREE.MeshStandardMaterial({
          color: 0x6b7280,
          metalness: 0.5,
          roughness: 0.5,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        });
        const plakaMat = new THREE.MeshStandardMaterial({
          color: 0x1d1d22,
          roughness: 0.6,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        });
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x3b3f4a, roughness: 0.85 });
        const kabloMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.5 });
        const ekipmanGrup = new THREE.Group();
        scene.add(ekipmanGrup);
        let ekipmanNesneleri: ThreeNS.Object3D[] = [];
        const golgeli = (m: ThreeNS.Mesh) => {
          m.castShadow = true;
          m.receiveShadow = true;
          return m;
        };

        const parcaYap = (e: EkipmanParcasi): ThreeNS.Object3D => {
          if (e.tur === 'bar') {
            const g = new THREE.Group();
            const sap = golgeli(
              new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, e.boy, 16), metal),
            );
            sap.rotation.z = Math.PI / 2;
            g.add(sap);
            if (e.plaka > 0) {
              for (const s of [-1, 1]) {
                const pl = golgeli(
                  new THREE.Mesh(new THREE.CylinderGeometry(e.plaka, e.plaka, 0.05, 40), plakaMat),
                );
                pl.rotation.z = Math.PI / 2;
                pl.position.x = s * (e.boy / 2 - 0.22);
                g.add(pl);
                const yaka = golgeli(
                  new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 16), metal),
                );
                yaka.rotation.z = Math.PI / 2;
                yaka.position.x = s * (e.boy / 2 - 0.27);
                g.add(yaka);
              }
            } else {
              for (const s of [-1, 1]) {
                const tutac = golgeli(
                  new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12), pedMat),
                );
                tutac.rotation.z = Math.PI / 2;
                tutac.position.x = s * (e.boy / 2 - 0.08);
                g.add(tutac);
              }
            }
            return g;
          }
          if (e.tur === 'dambil') {
            const g = new THREE.Group();
            const sap = golgeli(
              new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.15, 12), metal),
            );
            sap.rotation.z = Math.PI / 2;
            g.add(sap);
            for (const s of [-1, 1]) {
              const kafa = golgeli(
                new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.07, 20), plakaMat),
              );
              kafa.rotation.z = Math.PI / 2;
              kafa.position.x = s * 0.11;
              g.add(kafa);
            }
            return g;
          }
          if (e.tur === 'kutu') {
            return golgeli(
              new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), e.renk === 'ped' ? pedMat : kasaMat),
            );
          }
          if (e.tur === 'silindir') {
            return golgeli(
              new THREE.Mesh(
                new THREE.CylinderGeometry(1, 1, 1, 24),
                e.renk === 'ped' ? pedMat : metal,
              ),
            );
          }
          return new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), kabloMat);
        };

        const x1 = new THREE.Vector3(1, 0, 0);
        const y1 = new THREE.Vector3(0, 1, 0);
        const ekipmanGuncelle = (parcalar: readonly EkipmanParcasi[]) => {
          if (ekipmanNesneleri.length !== parcalar.length) {
            ekipmanGrup.clear();
            ekipmanNesneleri = parcalar.map(parcaYap);
            ekipmanNesneleri.forEach((n) => ekipmanGrup.add(n));
          }
          parcalar.forEach((e, i) => {
            const n = ekipmanNesneleri[i] as ThreeNS.Object3D;
            if (e.tur === 'bar' || e.tur === 'dambil') {
              n.position.copy(v3(e.merkez));
              n.quaternion.setFromUnitVectors(x1, v3(e.yon).normalize());
            } else if (e.tur === 'kutu') {
              n.position.copy(v3(e.merkez));
              n.scale.set(e.boyut[0], e.boyut[1], e.boyut[2]);
              n.rotation.set(0, 0, 0);
              n.quaternion.setFromEuler(new THREE.Euler(e.aci[0], e.aci[1], e.aci[2], 'YXZ'));
            } else if (e.tur === 'silindir') {
              n.position.copy(v3(e.merkez));
              n.scale.set(e.yaricap, e.boy, e.yaricap);
              n.quaternion.setFromUnitVectors(y1, v3(e.yon).normalize());
            } else {
              const a = v3(e.bas);
              const b = v3(e.son);
              n.position.copy(a.clone().add(b).multiplyScalar(0.5));
              n.scale.set(1, a.distanceTo(b), 1);
              n.quaternion.setFromUnitVectors(y1, b.sub(a).normalize());
            }
          });
        };

        // Bar yolu izi: son tekrarin noktalari
        const IZ_SAYI = 240;
        const izGeo = new THREE.BufferGeometry();
        izGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(IZ_SAYI * 3), 3));
        const izMat = new THREE.LineBasicMaterial({
          color: 0xe5323a,
          transparent: true,
          opacity: 0.9,
        });
        const izCizgi = new THREE.Line(izGeo, izMat);
        izCizgi.frustumCulled = false;
        scene.add(izCizgi);
        let izNoktalari: V3[] = [];

        // 360 derece nefes halkasi: karin cevresinde genisler, tutulunca sarı, verilince daralir
        const halkaMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.85,
          depthTest: false,
        });
        const halka = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.006, 8, 64), halkaMat);
        halka.renderOrder = 2;
        scene.add(halka);
        const spine01 = kemikler.get('spine_01') as ThreeNS.Bone;
        const NEFES_RENK = { in: 0x38bdf8, hold: 0xf59e0b, out: 0x34d399 } as const;

        // Kas vurgusu
        const kasBoya = (metin: HareketMetni, guc: number) => {
          for (const [ad, mat] of kas) {
            mat.color.copy(kasRenk.get(ad) as ThreeNS.Color);
            mat.emissive.setRGB(0, 0, 0);
          }
          const boya = (gruplar: readonly KasGrubu[], renk: number, siddet: number) => {
            for (const gr of gruplar)
              for (const ad of KAS_MALZEME[gr]) {
                const mat = kas.get(ad);
                if (!mat) continue;
                mat.color.lerp(new THREE.Color(renk), 0.35 + 0.4 * siddet);
                mat.emissive.setHex(renk).multiplyScalar(0.12 + 0.35 * siddet);
              }
          };
          boya(metin.yardimci, 0xf59e0b, guc * 0.6);
          boya(metin.birincil, 0xe5323a, guc);
        };

        const boyut = () => {
          const w = kap.clientWidth;
          const h = kap.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / Math.max(h, 1);
          camera.updateProjectionMatrix();
        };
        const ro = new ResizeObserver(boyut);
        ro.observe(kap);
        boyut();

        const kameraKur = () => {
          const { anim, kameraAcisi } = durum.current;
          const h = v3(anim.kamera.hedef);
          const u = anim.kamera.uzaklik;
          const yon = {
            capraz: new THREE.Vector3(0.78, 0.32, 0.62),
            yan: new THREE.Vector3(1, 0.16, 0.3),
            on: new THREE.Vector3(0.02, 0.18, 1),
            arka: new THREE.Vector3(-0.3, 0.25, -1),
          }[kameraAcisi].normalize();
          controls.target.copy(h);
          camera.position.copy(h.clone().add(yon.multiplyScalar(u)));
          controls.update();
        };
        const temaKur = () => {
          const renk = new THREE.Color(cssRenk('--sahne', '#17171a'));
          scene.background = renk;
          scene.fog = new THREE.Fog(renk, 6, 12);
          zeminMat.color.copy(renk).offsetHSL(0, 0, 0.05);
        };
        kontrol.current = {
          hareketKur: () => {
            ekipmanGrup.clear();
            ekipmanNesneleri = [];
            izNoktalari = [];
            kameraKur();
          },
          kamera: kameraKur,
          tema: temaKur,
        };
        temaKur();
        kameraKur();
        setYukleniyor(false);

        let onceki = performance.now();
        let sonId = '';
        const dongu = (simdi: number) => {
          kare = requestAnimationFrame(dongu);
          const dt = Math.min((simdi - onceki) / 1000, 0.1);
          onceki = simdi;
          const s = durum.current;
          if (s.anim.id !== sonId) {
            sonId = s.anim.id;
            kontrol.current?.hareketKur();
          }
          s.saat.ilerle(dt);
          const z = zamandaDurum(s.metin.fazlar, s.saat.t);
          const faz = s.metin.fazlar[z.fazIndeks];
          if (faz) {
            const par = fazParametresi(s.anim, faz, z.oran);
            const c = coz(s.anim.poz(par, dinlenme), dinlenme);
            pozUygula(c, s.anim.poz(par, dinlenme).kavrama);
            ekipmanGuncelle(s.anim.ekipman(c, par));

            // Iz: tekrar basinda sifirlanir
            if (s.iz && s.anim.iz) {
              const toplam = toplamSure(s.metin.fazlar);
              const icZaman = s.saat.t - z.tekrar * toplam;
              if (icZaman < 0.05) izNoktalari = [];
              const n = s.anim.iz(c, par);
              const son = izNoktalari[izNoktalari.length - 1];
              if (!son || Math.hypot(n[0] - son[0], n[1] - son[1], n[2] - son[2]) > 0.004) {
                izNoktalari.push(n);
                if (izNoktalari.length > IZ_SAYI) izNoktalari.shift();
              }
              const dizi = izGeo.getAttribute('position') as ThreeNS.BufferAttribute;
              izNoktalari.forEach((v, i) => dizi.setXYZ(i, v[0], v[1], v[2]));
              dizi.needsUpdate = true;
              izGeo.setDrawRange(0, izNoktalari.length);
              izCizgi.visible = true;
            } else {
              izCizgi.visible = false;
            }

            // Nefes halkasi
            const genis =
              faz.nefes === 'in'
                ? 1 + 0.16 * z.oran
                : faz.nefes === 'hold'
                  ? 1.16
                  : 1.16 - 0.16 * z.oran;
            spine01.getWorldPosition(halka.position);
            spine01.getWorldQuaternion(halka.quaternion);
            halka.quaternion.multiply(gecici.setFromAxisAngle(x1, Math.PI / 2));
            halka.scale.set(genis, genis * 0.78, 1);
            halkaMat.color.setHex(NEFES_RENK[faz.nefes]);

            const guc =
              faz.anahtar === 'con' || faz.anahtar === 'hold'
                ? 1
                : faz.anahtar === 'ecc'
                  ? 0.7
                  : 0.35;
            kasBoya(s.metin, guc);
          }
          controls.autoRotate = s.otoDon;
          controls.update();
          renderer.render(scene, camera);
        };
        kare = requestAnimationFrame(dongu);

        temizle = () => {
          ro.disconnect();
          controls.dispose();
          renderer.dispose();
        };
      } catch (e) {
        setHata(e instanceof Error ? e.message : String(e));
        setYukleniyor(false);
      }
    };
    void kur();
    return () => {
      iptal = true;
      cancelAnimationFrame(kare);
      temizle?.();
    };
  }, []);

  useEffect(() => kontrol.current?.kamera(), [p.kameraTetik, p.kameraAcisi]);
  useEffect(() => kontrol.current?.tema(), [p.tema]);

  return (
    <div class="sahne" ref={kapRef}>
      <canvas
        ref={tuvalRef}
        aria-label={`${p.metin.ad} üç boyutlu animasyonu; sürükleyerek döndür`}
      />
      {yukleniyor && <p class="sahne-not">Model yükleniyor…</p>}
      {hata && <p class="sahne-not">Üç boyutlu sahne açılamadı: {hata}</p>}
    </div>
  );
}
