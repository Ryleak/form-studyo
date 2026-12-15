import { useEffect, useRef, useState } from 'preact/hooks';
import type * as ThreeNS from 'three';
import type { EkipmanParcasi, HareketAnimasyonu, HareketMetni } from '../lib/hareket';
import { fazParametresi } from '../lib/hareket';
import { type KasId, calisanKaslar } from '../veri/kaslar';
import { type Sporcu, sporcuYukle } from './sporcu';
import {
  BURULMA_KEMIKLERI,
  COZULEN_KEMIKLER,
  DINLENME_NOKTALARI,
  type Cozum,
  type Dinlenme,
  type DinlenmeNoktasi,
  type Poz,
  coz,
} from '../lib/iskelet';
import type { Saat } from '../lib/saat';
import type { Q, V3 } from '../lib/vektor';
import { ilkHareketliFaz, nefesDolulugu, zamandaDurum } from '../lib/zaman';

export type KameraAcisi = 'capraz' | 'yan' | 'on' | 'arka';

export interface SahneOzellik {
  metin: HareketMetni;
  anim: HareketAnimasyonu;
  saat: Saat;
  kameraAcisi: KameraAcisi;
  kameraTetik: number;
  otoDon: boolean;
  iz: boolean;
  golge: boolean;
  tema: string;
  secili: KasId | null;
  kasSec: (id: KasId | null) => void;
}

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

        const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, stencil: true });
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
        const sporcu: Sporcu = await sporcuYukle(
          THREE,
          GLTFLoader,
          Math.min(renderer.capabilities.getMaxAnisotropy(), 8),
        );
        if (iptal) {
          sporcu.birak();
          renderer.dispose();
          return;
        }
        const model = sporcu.kok;
        scene.add(model);
        model.updateMatrixWorld(true);
        const kemik = sporcu.kemik;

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
        for (const ad of [...COZULEN_KEMIKLER, ...BURULMA_KEMIKLERI]) {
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
          t: 'l' | 'r';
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
                t,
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
              t,
              q0: b.quaternion.clone(),
              eksen: yan.clone().applyQuaternion(wq.invert()).normalize(),
              aci: isaret * 0.35,
            });
          }
        }

        const dunyaQ = new Map<string, ThreeNS.Quaternion>();
        const gecici = new THREE.Quaternion();
        const pozUygula = (c: Cozum, poz: Poz) => {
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
          for (const ad of BURULMA_KEMIKLERI) {
            const b = kemikler.get(ad) as ThreeNS.Bone;
            const yeni = q3(c.burulma[ad]).multiply(dinlenmeQ.get(ad) as ThreeNS.Quaternion);
            const ebeveynQ = dunyaQ.get((b.parent as ThreeNS.Object3D).name) ?? pelvisEbeveynQ;
            b.quaternion.copy(gecici.copy(ebeveynQ).invert().multiply(yeni));
          }
          pelvisEbeveyn.updateMatrixWorld(true);
          pelvis.position.copy(pelvisEbeveyn.worldToLocal(v3(c.legen)));
          for (const pk of parmakKemikleri) {
            pk.b.quaternion
              .copy(pk.q0)
              .multiply(
                gecici.setFromAxisAngle(pk.eksen, pk.aci * (poz.kavramaEl?.[pk.t] ?? poz.kavrama)),
              );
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
          color: 0x5f6b80,
          roughness: 0.55,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        });
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x5d6577, roughness: 0.8 });
        const dambilMat = new THREE.MeshStandardMaterial({ color: 0x6a7386, roughness: 0.5 });
        const kabloMat = new THREE.MeshStandardMaterial({ color: 0x8b93a3, roughness: 0.5 });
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
                // Plaka saydam, kenari dolu: yandan bakista govde arkasinda kaybolmaz.
                const kenar = new THREE.Mesh(
                  new THREE.TorusGeometry(e.plaka, 0.007, 10, 72),
                  dambilMat,
                );
                kenar.rotation.y = Math.PI / 2;
                kenar.position.x = pl.position.x;
                g.add(kenar);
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
                new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 6), dambilMat),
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

        // Bar yolu: butun tekrar onceden hesaplanir, hareket boyunca ayni cizgi durur.
        const izGeo = new THREE.BufferGeometry();
        const izMat = new THREE.LineBasicMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.9,
        });
        const izCizgi = new THREE.Line(izGeo, izMat);
        izCizgi.frustumCulled = false;
        scene.add(izCizgi);
        const izKur = () => {
          const { anim, metin } = durum.current;
          const noktalar = metin.fazlar.flatMap((f) =>
            f.bas === f.bitis
              ? []
              : Array.from({ length: 33 }, (_, i) => {
                  const par = fazParametresi(anim, f, i / 32);
                  return anim.iz?.(coz(anim.poz(par, dinlenme), dinlenme), par);
                }),
          );
          izGeo.setFromPoints(noktalar.flatMap((n) => (n ? [v3(n)] : [])));
        };

        // Golge pozlar: baslangic mavi, bitis mor. Istenince bir kez hesaplanir.
        let golgeler: ThreeNS.Group | null = null;
        const golgeSil = () => {
          golgeler?.traverse((n) => {
            const m = n as ThreeNS.Mesh;
            if (!m.isMesh) return;
            m.geometry.dispose();
            (m.material as ThreeNS.Material).dispose();
          });
          golgeler?.removeFromParent();
          golgeler = null;
        };
        const golgeKur = () => {
          const { anim, metin } = durum.current;
          const faz = ilkHareketliFaz(metin.fazlar);
          if (!faz) return;
          golgeler = new THREE.Group();
          for (const [oran, renk] of [
            [0, 0x38bdf8],
            // Surekli dongude uc poz fazin ceyregidir (karsi adim).
            [anim.dongu ? 0.25 : 1, 0xa78bfa],
          ] as const) {
            const poz = anim.poz(fazParametresi(anim, faz, oran), dinlenme);
            pozUygula(coz(poz, dinlenme), poz);
            golgeler.add(sporcu.golge(renk));
          }
          scene.add(golgeler);
        };

        // 360 derece nefes halkasi: karin cevresinde genisler, tutulunca sari, verilince daralir
        const halkaMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.85,
        });
        const halka = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.005, 10, 96), halkaMat);
        halka.renderOrder = 2;
        scene.add(halka);
        const spine01 = kemikler.get('spine_01') as ThreeNS.Bone;
        const NEFES_RENK = { in: 0x38bdf8, hold: 0xf59e0b, out: 0x34d399 } as const;

        // Kasa dokununca adi gosterilir; surukleme secim sayilmaz.
        const isin = new THREE.Raycaster();
        let basildi: [number, number] | null = null;
        tuval.addEventListener('pointerdown', (o) => {
          basildi = o.isPrimary ? [o.clientX, o.clientY] : null;
        });
        tuval.addEventListener('pointerup', (o) => {
          if (!basildi || Math.hypot(o.clientX - basildi[0], o.clientY - basildi[1]) > 6) return;
          const k = tuval.getBoundingClientRect();
          isin.setFromCamera(
            new THREE.Vector2(
              ((o.clientX - k.left) / k.width) * 2 - 1,
              1 - ((o.clientY - k.top) / k.height) * 2,
            ),
            camera,
          );
          const id = sporcu.bul(isin);
          durum.current.kasSec(id === durum.current.secili ? null : id);
        });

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
          // Dar (dikey) ekranda yatan govde kadraja sigsin: istenen yari genislik kadar uzaklas.
          const yariAci = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
          const u = Math.max(anim.kamera.uzaklik, (anim.kamera.genis ?? 0) / yariAci);
          const yon = {
            capraz: new THREE.Vector3(0.78, 0.32, 0.62),
            yan: new THREE.Vector3(1, 0.16, 0.3),
            on: new THREE.Vector3(0.02, 0.18, 1),
            arka: new THREE.Vector3(-0.3, 0.25, -1),
          }[kameraAcisi].normalize();
          // Sag yan calisiyorsa yan kameralar sagdan bakar.
          if (anim.kamera.sagdan) yon.x *= -1;
          controls.target.copy(h);
          camera.position.copy(h.clone().add(yon.multiplyScalar(u)));
          controls.update();
        };
        const temaKur = () => {
          const renk = new THREE.Color(cssRenk('--sahne', '#17171a'));
          scene.background = renk;
          scene.fog = new THREE.Fog(renk, 6, 12);
          zeminMat.color.copy(renk).offsetHSL(0, 0, 0.05);
          const hsl = { h: 0, s: 0, l: 0 };
          sporcu.acikTema(renk.getHSL(hsl).l > 0.5);
        };
        kontrol.current = {
          hareketKur: () => {
            ekipmanGrup.clear();
            ekipmanNesneleri = [];
            golgeSil();
            izKur();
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
          // Yavas cizen cihazda da sayac gercek zamani izler; sekme donusunde en cok 1 sn atlar.
          const dt = Math.min((simdi - onceki) / 1000, 1);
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
            const poz = s.anim.poz(par, dinlenme);
            const c = coz(poz, dinlenme);
            pozUygula(c, poz);
            ekipmanGuncelle(s.anim.ekipman(c, par));

            if (s.golge && !golgeler) {
              golgeKur();
              pozUygula(c, poz);
            } else if (!s.golge && golgeler) golgeSil();

            izCizgi.visible = s.iz && Boolean(s.anim.iz);

            // Nefes halkasi
            const dolu = nefesDolulugu(s.metin.fazlar, z.fazIndeks, z.oran);
            sporcu.nefes(dolu);
            const genis = 1 + 0.16 * dolu;
            spine01.getWorldPosition(halka.position);
            spine01.getWorldQuaternion(halka.quaternion);
            halka.quaternion.multiply(gecici.setFromAxisAngle(x1, Math.PI / 2));
            halka.scale.set(genis, genis * 0.8, 1);
            halkaMat.color.setHex(NEFES_RENK[faz.nefes]);

            const guc =
              faz.anahtar === 'con' || faz.anahtar === 'hold'
                ? 1
                : faz.anahtar === 'ecc'
                  ? 0.7
                  : 0.35;
            sporcu.secili(s.secili);
            sporcu.boya(calisanKaslar(s.metin), guc);
          }
          controls.autoRotate = s.otoDon;
          controls.update();
          // Yuksek makine kolonu kamera ile sporcunun arasina girerse gizlenir.
          const kx = camera.position.x - controls.target.x;
          const kz = camera.position.z - controls.target.z;
          for (const n of ekipmanNesneleri) {
            if ((n as ThreeNS.Mesh).material !== kasaMat || n.scale.y < 1) continue;
            const nx = n.position.x - controls.target.x;
            const nz = n.position.z - controls.target.z;
            n.visible =
              nx * kx + nz * kz < 0.82 * Math.hypot(kx, kz) * Math.max(Math.hypot(nx, nz), 0.01);
          }
          renderer.render(scene, camera);
        };
        kare = requestAnimationFrame(dongu);

        temizle = () => {
          ro.disconnect();
          controls.dispose();
          golgeSil();
          sporcu.birak();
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
