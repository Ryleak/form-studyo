import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { lazy, Suspense } from 'preact/compat';
import { NEFES_ETIKETLERI, SAKIN_NEFES_ETIKETLERI, ozetTemiz } from '../lib/hareket';
import {
  ANIMASYONLAR,
  HAREKETLER,
  ISINMALAR,
  SOGUMALAR,
  anaKimlik,
  animasyonBul,
  hareketBul,
  hashtenKimlik,
  hashtenSira,
  siraBul,
  yonler,
} from '../lib/hareketler/index';
import { HAREKET_ILETISI, gomuluTema } from '../lib/gomulu';
import { Saat } from '../lib/saat';
import { type Tercih, VARSAYILAN, tercihOku, tercihYaz } from '../lib/tercih';
import { fazBaslangici, oncekiSinir, sonrakiSinir, toplamSure, zamandaDurum } from '../lib/zaman';
import { adimAdi, kalanYazi } from '../lib/sira';
import { SIRALAR, type Sira } from '../veri/isinmaMetin';
import { type KasId, calisanKaslar, kasAdi } from '../veri/kaslar';
import type { KameraAcisi } from './Sahne';

const Sahne = lazy(() => import('./Sahne'));

const VARSAYILAN_ID = 'deep_squat';
const KAMERALAR: readonly { id: KameraAcisi; ad: string }[] = [
  { id: 'capraz', ad: 'Çapraz' },
  { id: 'yan', ad: 'Yan' },
  { id: 'on', ad: 'Ön' },
  { id: 'arka', ad: 'Arka' },
];
const HIZLAR = [0.25, 0.5, 1] as const;

function temaUygula(tema: Tercih['tema']) {
  const koyu =
    tema === 'koyu' ||
    (tema === 'sistem' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset['tema'] = koyu ? 'koyu' : 'acik';
  return koyu ? 'koyu' : 'acik';
}

export default function Studyo() {
  const [sira, setSira] = useState<Sira | null>(() => hashtenSira(location.hash) ?? null);
  const [adim, setAdim] = useState(0);
  const [bitti, setBitti] = useState(false);
  const [id, setId] = useState(
    () => sira?.adimlar[0]?.id ?? (hashtenKimlik(location.hash) || VARSAYILAN_ID),
  );
  const [gomulu] = useState(() => gomuluTema(location.search));
  const [tercih, setTercih] = useState<Tercih>(VARSAYILAN);
  const [etkinTema, setEtkinTema] = useState('acik');
  const [kamera, setKamera] = useState<KameraAcisi>('capraz');
  const [kameraTetik, setKameraTetik] = useState(0);
  const [secili, setSecili] = useState<KasId | null>(null);
  const saat = useRef(new Saat()).current;
  const [, setKare] = useState(0);

  // Ilk yukleme: tercih ve adres
  useEffect(() => {
    const t = tercihOku();
    setTercih(t);
    saat.hiz = t.hiz;
    setEtkinTema(temaUygula(gomulu ?? t.tema));
    const degisti = () => {
      const s = hashtenSira(location.hash);
      if (s) return siraBaslat(s, 0);
      const yeni = hashtenKimlik(location.hash);
      if (yeni) {
        setSira(null);
        setId(yeni);
      }
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);

  // Gomuluyken ust sayfa hangi hareketin acik oldugunu bilir.
  useEffect(() => {
    if (gomulu && window.parent !== window)
      window.parent.postMessage({ tur: HAREKET_ILETISI, id: anaKimlik(id) }, location.origin);
  }, [id]);

  // Sirada saat gercek zamanlidir; adimin suresi dolunca siradaki hareket acilir.
  useEffect(() => {
    saat.hiz = sira ? 1 : tercih.hiz;
    if (!sira) return;
    const zaman = setInterval(() => {
      const a = sira.adimlar[adim];
      if (!a || !saat.oynuyor || saat.t < a.sn) return;
      if (adim + 1 < sira.adimlar.length) siraBaslat(sira, adim + 1);
      else {
        saat.oynuyor = false;
        setBitti(true);
      }
    }, 80);
    return () => clearInterval(zaman);
  }, [sira, adim]);

  // Sira surerken telefon ekrani kararirsa sayac durur; destekleyen tarayicida ekran acik kalir.
  useEffect(() => {
    if (!sira || bitti || !('wakeLock' in navigator)) return;
    let kilit: WakeLockSentinel | null = null;
    let birakildi = false;
    const al = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (k) => {
          if (birakildi) void k.release();
          else kilit = k;
        },
        () => undefined,
      );
    };
    al();
    document.addEventListener('visibilitychange', al);
    return () => {
      birakildi = true;
      document.removeEventListener('visibilitychange', al);
      void kilit?.release();
    };
  }, [sira, bitti]);

  // Arayuz yaklasik 12 kez/sn tazelenir; animasyon kendi dongusundedir.
  useEffect(() => {
    const zaman = setInterval(() => setKare((k) => k + 1), 80);
    return () => clearInterval(zaman);
  }, []);

  const metin = hareketBul(id) ?? (HAREKETLER[0] as NonNullable<ReturnType<typeof hareketBul>>);
  const anim = animasyonBul(id);
  const kaslar = calisanKaslar(metin);
  const fazlar = metin.fazlar;
  const toplam = toplamSure(fazlar);
  const z = zamandaDurum(fazlar, saat.t);
  const faz = fazlar[z.fazIndeks];

  const tercihDegis = (yeni: Partial<Tercih>) => {
    const t = { ...tercih, ...yeni };
    setTercih(t);
    tercihYaz(t);
    if (!sira) saat.hiz = t.hiz;
    if (yeni.tema) setEtkinTema(temaUygula(t.tema));
  };

  function siraBaslat(s: Sira, i: number) {
    const a = s.adimlar[i];
    if (!a) return;
    saat.sifirla();
    saat.oynuyor = true;
    setSira(s);
    setAdim(i);
    setBitti(false);
    setId(a.id);
    setSecili(null);
  }

  const hareketSec = (yeni: string) => {
    const s = siraBul(yeni);
    if (s) {
      siraBaslat(s, 0);
      history.replaceState(null, '', `#${yeni}`);
      return;
    }
    setSira(null);
    saat.sifirla();
    saat.oynuyor = true;
    setId(yeni);
    setSecili(null);
    history.replaceState(null, '', `#${yeni}`);
  };

  // Bitis pozu: ilk fazin basladigi pozdan farkli olan ilk poz
  const bitisIndeks = useMemo(() => {
    const bas = fazlar[0]?.bas;
    const i = fazlar.findIndex((f) => f.bas !== bas);
    return i < 0 ? 0 : i;
  }, [fazlar]);
  const tekrarBasi = z.tekrar * toplam;

  const fazaGit = (i: number) => {
    saat.oynuyor = false;
    saat.durak = null;
    saat.t = tekrarBasi + fazBaslangici(fazlar, i) + 0.0001;
    setKare((k) => k + 1);
  };

  const hazirlar = HAREKETLER.filter((h) => ANIMASYONLAR[h.id]);
  const digerleri = HAREKETLER.filter((h) => !ANIMASYONLAR[h.id]);

  return (
    <div class={`studyo${gomulu ? ' gomulu' : ''}`}>
      {!gomulu && (
        <header class="ust">
          <h1>Form Stüdyosu</h1>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => tercihDegis({ tema: etkinTema === 'koyu' ? 'acik' : 'koyu' })}
          >
            {etkinTema === 'koyu' ? 'Açık tema' : 'Koyu tema'}
          </button>
        </header>
      )}

      <label class="secim">
        <span class="gizli">Hareket</span>
        <select
          value={sira?.id ?? anaKimlik(id)}
          onChange={(e) => hareketSec((e.target as HTMLSelectElement).value)}
        >
          <optgroup label="Hazır sıra">
            {SIRALAR.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ad}
              </option>
            ))}
          </optgroup>
          {(
            [
              ['Isınma', ISINMALAR],
              ['Soğuma ve esnetme', SOGUMALAR],
            ] as const
          ).map(([baslik, liste]) => (
            <optgroup key={baslik} label={baslik}>
              {liste.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.ad}
                </option>
              ))}
            </optgroup>
          ))}
          <optgroup label="Ağırlık hareketleri">
            {hazirlar.map((h) => (
              <option key={h.id} value={h.id}>
                {h.ad}
              </option>
            ))}
          </optgroup>
          {digerleri.length > 0 && (
            <optgroup label="Hazırlanıyor (yalnız metin)">
              {digerleri.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.ad}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </label>

      {sira && (
        <section class="kutu sira" aria-label={sira.ad}>
          <button
            type="button"
            class="dugme ikincil"
            aria-label="Önceki hareket"
            disabled={adim === 0}
            onClick={() => siraBaslat(sira, adim - 1)}
          >
            ◀
          </button>
          <p aria-live="polite">
            <strong>{bitti ? 'Sıra bitti' : kalanYazi(sira, adim, saat.t)}</strong>
            <span class="soluk">
              {adim + 1}/{sira.adimlar.length}
              {metin.yon ? ` · ${metin.yon}` : ''}
            </span>
          </p>
          <button
            type="button"
            class="dugme ikincil"
            aria-label="Sonraki hareket"
            disabled={adim + 1 >= sira.adimlar.length}
            onClick={() => siraBaslat(sira, adim + 1)}
          >
            ▶
          </button>
        </section>
      )}

      <section class="baslik">
        <h2>{metin.ad}</h2>
        <p class="soluk">
          {ozetTemiz(metin.ozet)}
          {!metin.bolum && ` · Tekrar süresi ${toplam.toLocaleString('tr-TR')} sn`}
        </p>
        {!sira && yonler(id).length > 0 && (
          <div class="grup" role="group" aria-label="Yön">
            {yonler(id).map((y) => (
              <button
                type="button"
                key={y.id}
                class={`dugme kucuk${y.id === id ? ' secili' : ''}`}
                aria-pressed={y.id === id}
                onClick={() => y.id !== id && hareketSec(y.id)}
              >
                {y.yon}
              </button>
            ))}
          </div>
        )}
      </section>

      {anim ? (
        <Suspense
          fallback={
            <div class="sahne">
              <p class="sahne-not">Sahne yükleniyor…</p>
            </div>
          }
        >
          <Sahne
            metin={metin}
            anim={anim}
            saat={saat}
            kameraAcisi={kamera}
            kameraTetik={kameraTetik}
            otoDon={tercih.otoDon}
            iz={tercih.iz}
            golge={tercih.golge}
            tema={etkinTema}
            secili={secili}
            kasSec={setSecili}
          />
        </Suspense>
      ) : (
        <div class="kutu bilgi">
          Bu hareketin animasyonu hazırlanıyor. Aşağıda fazlar, nefes ve sık hatalar var.
        </div>
      )}

      {anim && (
        <p class="kas-bilgi" aria-live="polite">
          {secili ? (
            <>
              <strong>{kasAdi(secili)}</strong>{' '}
              {kaslar.birincil.includes(secili)
                ? metin.esneme
                  ? 'bu esnetmede asıl gerilen kas.'
                  : 'bu harekette ana kas.'
                : kaslar.yardimci.includes(secili)
                  ? metin.esneme
                    ? 'bu esnetmede biraz gerilir.'
                    : 'bu harekette yardımcı kas.'
                  : metin.esneme
                    ? 'bu esnetmenin hedefi değil.'
                    : 'bu harekette asıl çalışan kas değil.'}
            </>
          ) : (
            `${metin.esneme ? 'Kırmızı asıl gerilen, turuncu biraz gerilen kas.' : 'Kırmızı ana kas, turuncu yardımcı kas.'} Adını görmek için kasa dokun.`
          )}
        </p>
      )}

      {/* Faz seridi: her bolum suresiyle orantili */}
      <ol class="fazlar" aria-label="Tempo fazları">
        {fazlar.map((f, i) => (
          <li key={f.anahtar + i} style={{ flexGrow: f.sn }}>
            <button
              type="button"
              class={`faz nefes-${f.nefes}${i === z.fazIndeks ? ' etkin' : ''}`}
              onClick={() => fazaGit(i)}
              aria-current={i === z.fazIndeks ? 'step' : undefined}
            >
              <span class="faz-sn">{f.sn} sn</span>
              <span class="faz-ad">{f.etiket}</span>
              {i === z.fazIndeks && (
                <span class="faz-dolum" style={{ width: `${Math.round(z.oran * 100)}%` }} />
              )}
            </button>
          </li>
        ))}
      </ol>

      {faz && (
        <section class={`kutu simdi nefes-${faz.nefes}`} aria-live="polite">
          <div class="simdi-ust">
            <strong class="simdi-ad">{faz.etiket}</strong>
            <span class="simdi-sayac">{z.kalan.toFixed(1)} sn</span>
          </div>
          <div class="simdi-nefes">
            <span class="rozet">
              {(metin.bolum ? SAKIN_NEFES_ETIKETLERI : NEFES_ETIKETLERI)[faz.nefes]}
            </span>
            <span class="soluk">Tekrar {z.tekrar + 1}</span>
          </div>
          <p>{faz.ipucu}</p>
        </section>
      )}

      <div class="kontroller">
        <button
          type="button"
          class="dugme ikincil"
          aria-label="Önceki faz"
          onClick={() => {
            saat.git(oncekiSinir(fazlar, saat.t));
            setKare((k) => k + 1);
          }}
        >
          ◀ Önceki
        </button>
        <button
          type="button"
          class="dugme ana"
          onClick={() => {
            saat.durak = null;
            saat.oynuyor = !saat.oynuyor;
            setKare((k) => k + 1);
          }}
        >
          {saat.oynuyor ? 'Durdur' : 'Oynat'}
        </button>
        <button
          type="button"
          class="dugme ikincil"
          aria-label="Sonraki faz"
          onClick={() => {
            saat.adimiBitir();
            saat.git(sonrakiSinir(fazlar, saat.t));
            setKare((k) => k + 1);
          }}
        >
          Sonraki ▶
        </button>
      </div>

      <div class="kontroller">
        {!anim?.dongu && (
          <>
            <button type="button" class="dugme ikincil" onClick={() => fazaGit(0)}>
              Başlangıç pozu
            </button>
            <button type="button" class="dugme ikincil" onClick={() => fazaGit(bitisIndeks)}>
              Bitiş pozu
            </button>
          </>
        )}
        {!sira && (
          <div class="grup" role="group" aria-label="Hız">
            {HIZLAR.map((h) => (
              <button
                type="button"
                key={h}
                class={`dugme kucuk${tercih.hiz === h ? ' secili' : ''}`}
                aria-pressed={tercih.hiz === h}
                onClick={() => tercihDegis({ hiz: h })}
              >
                {h === 1 ? '1×' : `${h.toLocaleString('tr-TR')}×`}
              </button>
            ))}
          </div>
        )}
      </div>

      {sira && (
        <section class="kutu">
          <h3>{sira.ad}</h3>
          <ol class="sira-liste">
            {sira.adimlar.map((a, i) => (
              <li key={a.id}>
                <button
                  type="button"
                  class={`dugme kucuk${i === adim ? ' secili' : ''}`}
                  aria-current={i === adim ? 'step' : undefined}
                  onClick={() => siraBaslat(sira, i)}
                >
                  <span>{adimAdi(a.id)}</span>
                  <span>{a.sn >= 120 ? `${a.sn / 60} dk` : `${Math.round(a.sn)} sn`}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {anim && (
        <div class="kontroller">
          <div class="grup" role="group" aria-label="Kamera">
            {KAMERALAR.map((k) => (
              <button
                type="button"
                key={k.id}
                class={`dugme kucuk${kamera === k.id ? ' secili' : ''}`}
                aria-pressed={kamera === k.id}
                onClick={() => {
                  setKamera(k.id);
                  setKameraTetik((n) => n + 1);
                }}
              >
                {k.ad}
              </button>
            ))}
          </div>
          <button
            type="button"
            class={`dugme kucuk${tercih.otoDon ? ' secili' : ''}`}
            aria-pressed={tercih.otoDon}
            onClick={() => tercihDegis({ otoDon: !tercih.otoDon })}
          >
            360° döndür
          </button>
          {anim.iz && (
            <button
              type="button"
              class={`dugme kucuk${tercih.iz ? ' secili' : ''}`}
              aria-pressed={tercih.iz}
              onClick={() => tercihDegis({ iz: !tercih.iz })}
            >
              Hareket yolu
            </button>
          )}
          <button
            type="button"
            class={`dugme kucuk${tercih.golge ? ' secili' : ''}`}
            aria-pressed={tercih.golge}
            onClick={() => tercihDegis({ golge: !tercih.golge })}
          >
            Gölge poz
          </button>
        </div>
      )}
      {anim && (
        <p class="soluk kucuk-yazi">
          {tercih.golge
            ? anim.dongu
              ? 'Mavi ve mor gölge birbirinin karşı adımı.'
              : 'Mavi gölge başlangıç, mor gölge bitiş pozu.'
            : 'Sahneyi parmakla ya da fareyle sürükleyip her açıdan bak.'}
        </p>
      )}

      <div class="kartlar">
        {anim && (
          <>
            <section class="kutu">
              <h3>{anim.dongu ? 'Duruş' : 'Başlangıç pozisyonu'}</h3>
              <p>{anim.baslangic}</p>
            </section>
            <section class="kutu">
              <h3>{anim.dongu ? 'Adım' : 'Bitiş pozisyonu'}</h3>
              <p>{anim.bitis}</p>
            </section>
          </>
        )}
        <section class="kutu">
          <h3>Nefes</h3>
          <p>{metin.nefes}</p>
          <p class="soluk kucuk-yazi">
            {metin.bolum
              ? 'Halka rengi: mavi burundan al, sarı kısa dur, yeşil yavaşça ver.'
              : 'Halka rengi: mavi burundan al, sarı tut (karın 360° kilitli), yeşil dudaktan “tıssss” ver.'}
          </p>
        </section>
        <section class="kutu">
          <h3>Sık hatalar</h3>
          <ul>
            {metin.hatalar.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
        <section class="kutu">
          <h3>Form</h3>
          <p>{metin.form}</p>
        </section>
        <section class="kutu">
          <h3>{metin.esneme ? 'Gerilen kaslar' : 'Çalışan kaslar'}</h3>
          {(['birincil', 'yardimci'] as const)
            .filter((tur) => kaslar[tur].length > 0)
            .map((tur) => (
              <div key={tur}>
                <p class={`kas ${tur}`}>
                  {metin.esneme
                    ? tur === 'birincil'
                      ? 'Asıl gerilen'
                      : 'Biraz gerilen'
                    : tur === 'birincil'
                      ? 'Ana'
                      : 'Yardımcı'}
                </p>
                <div class="kas-liste">
                  {kaslar[tur].map((k) => (
                    <button
                      type="button"
                      key={k}
                      class={`dugme kucuk${secili === k ? ' secili' : ''}`}
                      aria-pressed={secili === k}
                      disabled={!anim}
                      onClick={() => setSecili(secili === k ? null : k)}
                    >
                      {kasAdi(k)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </section>
      </div>
      <p class="soluk kucuk-yazi alt-not">
        Genel bilgidir, tıbbi tavsiye değildir. Ağrın olursa bırak, hekimine danış.
      </p>
      <p class="soluk kucuk-yazi alt-not">
        Kas modeli:{' '}
        <a href="https://www.z-anatomy.com" target="_blank" rel="noopener">
          Z-Anatomy
        </a>{' '}
        ve BodyParts3D (© The Database Center for Life Science) kaynağından uyarlandı,{' '}
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr"
          target="_blank"
          rel="noopener license"
        >
          CC BY-SA 4.0
        </a>
        .
      </p>
    </div>
  );
}
