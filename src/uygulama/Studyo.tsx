import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { lazy, Suspense } from 'preact/compat';
import { NEFES_ETIKETLERI, ozetTemiz } from '../lib/hareket';
import {
  ANIMASYONLAR,
  HAREKETLER,
  anaKimlik,
  animasyonBul,
  hareketBul,
  hashtenKimlik,
  yonler,
} from '../lib/hareketler/index';
import { HAREKET_ILETISI, gomuluTema } from '../lib/gomulu';
import { Saat } from '../lib/saat';
import { type Tercih, VARSAYILAN, tercihOku, tercihYaz } from '../lib/tercih';
import { fazBaslangici, oncekiSinir, sonrakiSinir, toplamSure, zamandaDurum } from '../lib/zaman';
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
  const [id, setId] = useState(() => hashtenKimlik(location.hash) ?? VARSAYILAN_ID);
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
    const ilk = hashtenKimlik(location.hash);
    if (ilk) setId(ilk);
    const degisti = () => {
      const yeni = hashtenKimlik(location.hash);
      if (yeni) setId(yeni);
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);

  // Gomuluyken ust sayfa hangi hareketin acik oldugunu bilir.
  useEffect(() => {
    if (gomulu && window.parent !== window)
      window.parent.postMessage({ tur: HAREKET_ILETISI, id: anaKimlik(id) }, location.origin);
  }, [id]);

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
    saat.hiz = t.hiz;
    if (yeni.tema) setEtkinTema(temaUygula(t.tema));
  };

  const hareketSec = (yeni: string) => {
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
          value={anaKimlik(id)}
          onChange={(e) => hareketSec((e.target as HTMLSelectElement).value)}
        >
          <optgroup label="Animasyonu hazır">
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

      <section class="baslik">
        <h2>{metin.ad}</h2>
        <p class="soluk">
          {ozetTemiz(metin.ozet)} · Tekrar süresi {toplam.toLocaleString('tr-TR')} sn
        </p>
        {yonler(id).length > 0 && (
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
                ? 'bu harekette ana kas.'
                : kaslar.yardimci.includes(secili)
                  ? 'bu harekette yardımcı kas.'
                  : 'bu harekette asıl çalışan kas değil.'}
            </>
          ) : (
            'Kırmızı ana kas, turuncu yardımcı kas. Adını görmek için kasa dokun.'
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
            <span class="rozet">{NEFES_ETIKETLERI[faz.nefes]}</span>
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
            saat.git(sonrakiSinir(fazlar, saat.t));
            setKare((k) => k + 1);
          }}
        >
          Sonraki ▶
        </button>
      </div>

      <div class="kontroller">
        <button type="button" class="dugme ikincil" onClick={() => fazaGit(0)}>
          Başlangıç pozu
        </button>
        <button type="button" class="dugme ikincil" onClick={() => fazaGit(bitisIndeks)}>
          Bitiş pozu
        </button>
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
      </div>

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
            ? 'Mavi gölge başlangıç, mor gölge bitiş pozu.'
            : 'Sahneyi parmakla ya da fareyle sürükleyip her açıdan bak.'}
        </p>
      )}

      <div class="kartlar">
        {anim && (
          <>
            <section class="kutu">
              <h3>Başlangıç pozisyonu</h3>
              <p>{anim.baslangic}</p>
            </section>
            <section class="kutu">
              <h3>Bitiş pozisyonu</h3>
              <p>{anim.bitis}</p>
            </section>
          </>
        )}
        <section class="kutu">
          <h3>Nefes</h3>
          <p>{metin.nefes}</p>
          <p class="soluk kucuk-yazi">
            Halka rengi: mavi burundan al, sarı tut (karın 360° kilitli), yeşil dudaktan “tıssss”
            ver.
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
          <h3>Çalışan kaslar</h3>
          {(['birincil', 'yardimci'] as const)
            .filter((tur) => kaslar[tur].length > 0)
            .map((tur) => (
              <div key={tur}>
                <p class={`kas ${tur}`}>{tur === 'birincil' ? 'Ana' : 'Yardımcı'}</p>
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
