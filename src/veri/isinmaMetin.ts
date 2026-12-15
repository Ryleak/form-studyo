// Isinma ve soguma hareketlerinin metni. Kimlikler bu uygulamaya aittir (ADR-0008).
import type { Faz, HareketMetni, NefesTipi } from '../lib/hareket';

const faz = (
  anahtar: string,
  etiket: string,
  sn: number,
  bas: string,
  bitis: string,
  nefes: NefesTipi,
  ipucu: string,
): Faz => ({ anahtar, etiket, sn, bas, bitis, nefes, ipucu });

const ALT = ['altA', 'altB'] as const;
const UST = ['ustA', 'ustB'] as const;
const HER = ['altA', 'ustA', 'altB', 'ustB'] as const;

/** 30 saniyelik esnetme: yerles, iki sakin nefes, birak. */
const esnemeFazlari = (gir: string, ver: string, birak: string): readonly Faz[] => [
  faz('ecc', 'YERLEŞ', 4, 'bas', 'gergin', 'out', gir),
  faz('hold', 'NEFES AL', 4, 'gergin', 'gergin', 'in', 'Olduğun yerde kal, karnına nefes al.'),
  faz('hold', 'GEVŞE', 7, 'gergin', 'derin', 'out', ver),
  faz('hold', 'NEFES AL', 4, 'derin', 'derin', 'in', 'Zıplatma, zorlamadan bekle.'),
  faz('hold', 'GEVŞE', 7, 'derin', 'derin', 'out', 'Omuzlarını ve çeneni gevşet.'),
  faz('es', 'BIRAK', 4, 'derin', 'bas', 'in', birak),
];

const ESNEME_NEFESI =
  'Nefesini tutma. Burundan 4 sn al, 7 sn yavaşça ver; her verişte biraz daha gevşe.';

type Ek = Omit<HareketMetni, 'tekrar' | 'dinlenmeSn' | 'birincil' | 'yardimci'>;
const ek = (m: Ek): HareketMetni => ({
  ...m,
  tekrar: 1,
  dinlenmeSn: 0,
  birincil: [],
  yardimci: [],
});

export const ISINMA_METINLERI: readonly HareketMetni[] = [
  {
    id: 'cross_trainer',
    bolum: 'isinma' as const,
    gunler: HER,
    ad: 'Cross Trainer',
    ozet: 'Her gün ısınma · 5 dk',
    form: 'Dik dur, ayak tabanını pedaldan kaldırma. İlk 2 dakika hafif, sonra nefesin biraz hızlanacak kadar tempolu git. Kolları da çalıştır ama ağırlığını tutamağa verme.',
    nefes: 'Dört adımda al, dört adımda ver. Tempo artınca daha sık nefes alman normal.',
    hatalar: [
      'Tutamağa asılıp öne kapanmak.',
      'Dizleri her adımda kilitlemek.',
      'İlk dakikadan yüksek dirençle başlamak.',
    ],
    fazlar: [
      faz('ecc', 'NEFES AL · 4 ADIM', 2.8, 'bas', 'orta', 'in', 'Dik dur, omuzlarını gevşet.'),
      faz('ecc', 'NEFES VER · 4 ADIM', 2.8, 'orta', 'son', 'out', 'Topuktan it, dizini kilitleme.'),
    ],
  },
  {
    id: 'bacak_savurma',
    bolum: 'isinma' as const,
    gunler: ALT,
    ad: 'Bacak Savurma',
    ozet: 'Alt gün ısınma · her yan 12 tekrar',
    form: 'Sabit bir yere tutun. Serbest bacağını kalçadan öne ve arkaya sarkaç gibi salla. Küçük başla, her savuruşta biraz büyüt; gövden yerinde kalsın.',
    nefes: 'Öne giderken ver, arkaya giderken al.',
    hatalar: [
      'Bacağı yükseltmek için belini yuvarlamak.',
      'Arkaya giderken belini çukurlaştırmak.',
      'İlk savuruştan en yükseğe zorlamak.',
    ],
    fazlar: [
      faz('con', 'ÖNE SAVUR', 0.9, 'geri', 'on', 'out', 'Kalçadan salla, gövden yerinde.'),
      faz('ecc', 'ARKAYA', 0.9, 'on', 'geri', 'in', 'Belini çukurlaştırmadan geri bırak.'),
    ],
  },
  {
    id: 'donuslu_hamle',
    bolum: 'isinma' as const,
    gunler: ALT,
    ad: 'Dönüşlü Hamle (Lunge)',
    ozet: 'Alt gün ısınma · her yan 3 tekrar',
    form: 'Uzun bir adım at, arka dizi yere yaklaştır. Kalçan öne bakarken göğsünü ön bacağına doğru döndür, o taraftaki kolu arkaya aç. Ortaya dön, ön topuktan iterek kalk.',
    nefes: 'İnerken al, dönerken ver. Ortaya gelirken al, kalkarken ver.',
    hatalar: [
      'Ön dizin içe düşmesi.',
      'Göğüs yerine kalçayı döndürmek.',
      'Adımı kısa atıp ön topuğu kaldırmak.',
    ],
    fazlar: [
      faz(
        'ecc',
        'ADIM AT, İN',
        2,
        'ayakta',
        'hamle',
        'in',
        'Uzun adım at, arka dizi yere yaklaştır.',
      ),
      faz('con', 'DÖN', 1.5, 'hamle', 'donus', 'out', 'Göğsünü ön bacağına çevir, kolunu aç.'),
      faz('hold', 'KAL', 1, 'donus', 'donus', 'hold', 'Kalça öne baksın, arka bacak uzun.'),
      faz('ecc', 'ORTAYA DÖN', 1.2, 'donus', 'hamle', 'in', 'Kolunu öne getir.'),
      faz('con', 'KALK', 1.8, 'hamle', 'ayakta', 'out', 'Ön topuktan iterek geri çekil.'),
      faz('es', 'ES', 0.8, 'ayakta', 'ayakta', 'in', 'Dik dur, yeniden hazırlan.'),
    ],
  },
  {
    id: 'kalca_koprusu',
    bolum: 'isinma' as const,
    gunler: ALT,
    ad: 'Kalça Köprüsü',
    ozet: 'Alt gün ısınma · 8 tekrar',
    form: 'Sırtüstü yat, dizlerini kır. Topuklarından iterek kalçanı kaldır; omuz, kalça ve diz bir çizgide olsun. Üstte kalçanı sık, yavaş in.',
    nefes: 'Kalkarken ver, üstte kısa dur, inerken al.',
    hatalar: [
      'Kalça yerine belden yükselmek.',
      'Ayakları fazla uzağa koyup arka bacağa yüklenmek.',
      'Dizleri içe düşürmek.',
    ],
    fazlar: [
      faz('con', 'KALDIR', 1.5, 'alt', 'ust', 'out', 'Topuklarından it, kalçanı sık.'),
      faz('hold', 'SIK', 1.5, 'ust', 'ust', 'hold', 'Kaburgaların aşağıda kalsın.'),
      faz('ecc', 'İNDİR', 2, 'ust', 'alt', 'in', 'Yavaşça yere dön.'),
      faz('es', 'ES', 0.5, 'alt', 'alt', 'in', 'Kalçan yere değsin, gevşe.'),
    ],
  },
  {
    id: 'hip_hinge',
    bolum: 'isinma' as const,
    gunler: ALT,
    ad: 'Ağırlıksız Hip Hinge',
    ozet: 'Alt gün ısınma · 9 tekrar',
    form: 'Dizlerin hafif kırık dursun. Kalçanla arkandaki kapıyı kapatır gibi geriye git, ellerin uyluklarında dize doğru kaysın. Sırtın düz kalsın; arka bacakta gerilme başlayınca kalçanı öne iterek kalk.',
    nefes: 'Eğilirken al, kalkarken ver.',
    hatalar: [
      'Kalçayı geri götürmek yerine dizleri bükmek.',
      'Sırtı yuvarlamak.',
      'Kalkınca bele yaslanıp geriye devrilmek.',
    ],
    fazlar: [
      faz('ecc', 'KALÇA GERİYE', 2, 'dik', 'egik', 'in', 'Kalçanla arkandaki kapıyı kapat.'),
      faz('hold', 'GERİLMEYİ HİSSET', 0.8, 'egik', 'egik', 'hold', 'Sırt düz, kaval kemiği dik.'),
      faz('con', 'KALK', 1.4, 'egik', 'dik', 'out', 'Kalçanı öne it, dik dur.'),
      faz('es', 'ES', 0.6, 'dik', 'dik', 'in', 'Dizlerin hafif kırık kalsın.'),
    ],
  },
  {
    id: 'kedi_deve',
    bolum: 'isinma' as const,
    gunler: UST,
    ad: 'Kedi-Deve',
    ozet: 'Üst gün ısınma · 6 tekrar',
    form: 'Eller omuzların, dizler kalçanın altında. Yeri iterek sırtını tavana yuvarla, sonra göğsünü yere doğru bırak. Kolların düz kalsın, hareket omurgadan gelsin.',
    nefes: 'Sırtını yuvarlarken ver, göğsünü bırakırken al.',
    hatalar: [
      'Yalnız başı oynatmak.',
      'Dirsekleri bükmek ya da kalçayı topuklara kaydırmak.',
      'Belde ağrı olan noktaya zorlamak.',
    ],
    fazlar: [
      faz('con', 'SIRTI YUVARLA', 3, 'deve', 'kedi', 'out', 'Yeri it, karnını içeri çek.'),
      faz('hold', 'KISA DUR', 0.7, 'kedi', 'kedi', 'hold', 'Kürek kemiklerinin arası açılsın.'),
      faz('ecc', 'GÖĞSÜ BIRAK', 3, 'kedi', 'deve', 'in', 'Göğsünü öne ve aşağı uzat.'),
      faz('es', 'KISA DUR', 0.8, 'deve', 'deve', 'in', 'Boynunu geriye kırma.'),
    ],
  },
  {
    id: 'gogus_acma',
    bolum: 'isinma' as const,
    gunler: UST,
    ad: 'Yan Yatarak Göğüs Açma (Open Book)',
    ozet: 'Üst gün ısınma · her yan 3 tekrar',
    form: 'Yan yat, dizlerini 90° kır ve üst üste tut. Üstteki kolunu tavandan geçirip arkaya aç, göğsün ve bakışın kolu izlesin. Dizlerin ayrılmasın.',
    nefes: 'Açılırken ver, açıkta bir nefes al, dönerken ver.',
    hatalar: [
      'Dizlerin birbirinden ayrılması.',
      'Göğsü çevirmeden yalnız kolu geriye zorlamak.',
      'Hareketi hızla savurmak.',
    ],
    fazlar: [
      faz('con', 'ARKAYA AÇ', 3, 'kapali', 'acik', 'out', 'Kolunla birlikte göğsünü çevir.'),
      faz('hold', 'AÇIK KAL', 3, 'acik', 'acik', 'in', 'Kaburgalarına nefes al, dizler bir arada.'),
      faz('ecc', 'KAPAT', 3, 'acik', 'kapali', 'out', 'Aynı yoldan yavaşça dön.'),
      faz('es', 'ES', 1, 'kapali', 'kapali', 'in', 'Avuçlar birleşsin.'),
    ],
  },
  {
    id: 'bant_dis_rotasyon',
    bolum: 'isinma' as const,
    gunler: UST,
    ad: 'Bantla Omuz Dış Rotasyon',
    ozet: 'Üst gün ısınma · 9 tekrar · hafif bant',
    form: 'Dirseklerin 90° ve kaburgalarına yapışık. Hafif bandı iki elinle tut, ön kollarını dışa aç. Dirseklerin yerinden oynamadan yavaş dön.',
    nefes: 'Açarken ver, dönerken al.',
    hatalar: [
      'Dirseklerin gövdeden ayrılması.',
      'Sert bant seçip omuzları kulağa kaldırmak.',
      'Bileği geriye kırmak.',
    ],
    fazlar: [
      faz('con', 'DIŞA AÇ', 1.3, 'ic', 'dis', 'out', 'Dirsekler yapışık, ön kolları aç.'),
      faz('hold', 'KISA DUR', 0.7, 'dis', 'dis', 'hold', 'Kürekler hafif geride ve aşağıda.'),
      faz('ecc', 'YAVAŞ DÖN', 2, 'dis', 'ic', 'in', 'Bandın seni çekmesine diren.'),
      faz('es', 'ES', 0.5, 'ic', 'ic', 'in', 'Bant hafif gergin kalsın.'),
    ],
  },
  {
    id: 'kurek_sinavi',
    bolum: 'isinma' as const,
    gunler: UST,
    ad: 'Kürek Şınavı',
    ozet: 'Üst gün ısınma · 8 tekrar',
    form: 'Şınav duruşuna geç, dirseklerin düz kalsın. Göğsünü küreklerinin arasına bırak, sonra yeri iterek sırtının üstünü yükselt. Hareket birkaç santimdir. Zor gelirse dizlerinin üstünde yap.',
    nefes: 'İterken ver, göğsünü bırakırken al.',
    hatalar: [
      'Dirsekleri büküp şınava çevirmek.',
      'Kalçayı düşürmek ya da havaya kaldırmak.',
      'Başı öne sarkıtmak.',
    ],
    fazlar: [
      faz('con', 'YERİ İT', 1.2, 'alt', 'ust', 'out', 'Dirsekler düz, kürekler yana açılsın.'),
      faz('hold', 'KISA DUR', 0.8, 'ust', 'ust', 'hold', 'Vücudun düz bir çizgi.'),
      faz('ecc', 'GÖĞSÜ BIRAK', 1.6, 'ust', 'alt', 'in', 'Kürekler birbirine yaklaşsın.'),
      faz('es', 'KISA DUR', 0.8, 'alt', 'alt', 'in', 'Belini sarkıtma.'),
    ],
  },
].map(ek);

export const SOGUMA_METINLERI: readonly HareketMetni[] = [
  {
    id: 'egimli_yuruyus',
    bolum: 'soguma' as const,
    gunler: HER,
    ad: 'Eğimli Yürüyüş',
    ozet: 'Her gün soğuma · 15 dk',
    form: 'Eğimi ve hızı konuşabildiğin ama şarkı söyleyemediğin yere ayarla. Dik yürü, tutamağı bırak, adımların doğal olsun. Son 2 dakikada eğimi ve hızı düşür.',
    nefes: 'Dört adımda al, dört adımda ver. Burundan nefes alamıyorsan tempo fazladır.',
    hatalar: [
      'Tutamağa asılmak: eğimin etkisi gider.',
      'Belden öne kapanmak.',
      'Adımı fazla uzatıp dizi kilitleyerek basmak.',
    ],
    fazlar: [
      faz('ecc', 'NEFES AL · 4 ADIM', 2.3, 'bas', 'orta', 'in', 'Topukla bas, ileriye bak.'),
      faz(
        'ecc',
        'NEFES VER · 4 ADIM',
        2.3,
        'orta',
        'son',
        'out',
        'Ayak burnundan it, omuzlar gevşek.',
      ),
    ],
  },
  {
    id: 'esneme_kalca_bukucu',
    bolum: 'soguma' as const,
    esneme: true as const,
    gunler: ALT,
    ad: 'Kalça Bükücü Esnetme',
    ozet: 'Alt gün soğuma · her yan 30 sn',
    form: 'Esnetilecek tarafın dizini minderin üstüne koy. Önce kalçanı sıkıp kuyruk sokumunu içeri al, sonra kalçanı öne kaydır. Gövden dik kalsın.',
    nefes: ESNEME_NEFESI,
    hatalar: [
      'Belini çukurlaştırarak öne gitmek: gerilme kasıktan bele kaçar.',
      'Dizi sert zemine koymak.',
    ],
    fazlar: esnemeFazlari(
      'Kuyruk sokumunu içeri al, kalçanı öne kaydır.',
      'Kalçan sıkılı, biraz daha öne.',
      'Kalçanı yavaşça geri al.',
    ),
  },
  {
    id: 'esneme_arka_bacak',
    bolum: 'soguma' as const,
    esneme: true as const,
    gunler: ALT,
    ad: 'Arka Bacak Esnetme',
    ozet: 'Alt gün soğuma · her yan 30 sn',
    form: 'Topuğunu alçak bir sehpaya koy, dizin düze yakın olsun. Sırtını uzun tutup kalçadan eğil. Ayağına uzanman gerekmez; gerilmeyi uyluğun arkasında hisset.',
    nefes: ESNEME_NEFESI,
    hatalar: [
      'Sırtı yuvarlayıp ayağa uzanmaya çalışmak.',
      'Dize elle bastırmak.',
      'Yüksek sehpa seçip kalçayı yana çevirmek.',
    ],
    fazlar: esnemeFazlari(
      'Sırtın uzun, kalçadan öne eğil.',
      'Göğsün öne, biraz daha eğil.',
      'Yavaşça doğrul.',
    ),
  },
  {
    id: 'esneme_kalca',
    bolum: 'soguma' as const,
    esneme: true as const,
    gunler: ALT,
    ad: 'Kalça Esnetme (4 Figürü)',
    ozet: 'Alt gün soğuma · her yan 30 sn',
    form: 'Sehpaya otur, bir ayağının bileğini karşı dizinin hemen üstüne koy. Üstteki ayağını kendine doğru çekili tut ve sırtın uzun, kalçadan öne eğil.',
    nefes: ESNEME_NEFESI,
    hatalar: [
      'Üstteki dize elle bastırmak.',
      'Sırtı yuvarlayıp başı düşürmek.',
      'Diz içinde ağrı varken sürdürmek.',
    ],
    fazlar: esnemeFazlari(
      'Sırtın uzun, kalçadan öne eğil.',
      'Göğsün kavalına yaklaşsın.',
      'Yavaşça doğrul.',
    ),
  },
  {
    id: 'esneme_gogus',
    bolum: 'soguma' as const,
    esneme: true as const,
    gunler: UST,
    ad: 'Kapı Eşiğinde Göğüs Esnetme',
    ozet: 'Üst gün soğuma · 3×30 sn',
    form: 'Ön kollarını pervaza daya, dirseklerin omuz hizasında olsun. Bir adım önde, göğsünü eşikten öne geçir. Gerilme göğsün önünde olmalı.',
    nefes: ESNEME_NEFESI,
    hatalar: [
      'Omuz önünde batma varken zorlamak; dirsekleri indir.',
      'Göğüs yerine karnı öne itip belini çukurlaştırmak.',
      'Omuzları kulağa kaldırmak.',
    ],
    fazlar: esnemeFazlari(
      'Göğsünü eşikten yavaşça geçir.',
      'Kürekler hafif geride, biraz daha öne.',
      'Ağırlığını arka ayağa al.',
    ),
  },
  {
    id: 'esneme_kanat',
    bolum: 'soguma' as const,
    esneme: true as const,
    gunler: UST,
    ad: 'Kanat Esnetme (Çocuk Pozu)',
    ozet: 'Üst gün soğuma · 3×30 sn',
    form: 'Ellerini yerde önde sabitle, kalçanı topuklarına doğru oturt. Kollarını uzat, göğsünü yere bırak. Bir tarafı daha çok hissetmek için ellerini karşı yana kaydır.',
    nefes: ESNEME_NEFESI,
    hatalar: [
      'Elleri geri kaydırıp gerilmeyi kaybetmek.',
      'Omuzda sıkışma varken kolları zorla uzatmak.',
      'Dizde ağrı varken topuğa tam oturmak; araya minder koy.',
    ],
    fazlar: esnemeFazlari(
      'Kalçanı topuklarına doğru oturt.',
      'Koltuk altların yere yaklaşsın.',
      'Ellerinden it, yavaşça kalk.',
    ),
  },
].map(ek);

/** Hazir sira: adimlar arka arkaya oynar; `/sag` ayni hareketin sag yanidir. */
export interface Sira {
  id: string;
  ad: string;
  adimlar: readonly { id: string; sn: number }[];
}

const ikiYan = (id: string, sn: number) => [
  { id, sn },
  { id: `${id}/sag`, sn },
];

export const SIRALAR: readonly Sira[] = [
  {
    id: 'sira_alt_isinma',
    ad: 'Alt gün ısınma · 8 dk',
    adimlar: [
      { id: 'cross_trainer', sn: 300 },
      ...ikiYan('bacak_savurma', 21.6),
      ...ikiYan('donuslu_hamle', 24.9),
      { id: 'kalca_koprusu', sn: 44 },
      { id: 'hip_hinge', sn: 43.2 },
    ],
  },
  {
    id: 'sira_ust_isinma',
    ad: 'Üst gün ısınma · 8 dk',
    adimlar: [
      { id: 'cross_trainer', sn: 300 },
      { id: 'kedi_deve', sn: 45 },
      ...ikiYan('gogus_acma', 30),
      { id: 'bant_dis_rotasyon', sn: 40.5 },
      { id: 'kurek_sinavi', sn: 35.2 },
    ],
  },
  {
    id: 'sira_alt_soguma',
    ad: 'Alt gün soğuma · 18 dk',
    adimlar: [
      { id: 'egimli_yuruyus', sn: 900 },
      ...ikiYan('esneme_kalca_bukucu', 30),
      ...ikiYan('esneme_arka_bacak', 30),
      ...ikiYan('esneme_kalca', 30),
    ],
  },
  {
    id: 'sira_ust_soguma',
    ad: 'Üst gün soğuma · 18 dk',
    adimlar: [
      { id: 'egimli_yuruyus', sn: 900 },
      { id: 'esneme_gogus', sn: 90 },
      { id: 'esneme_kanat', sn: 90 },
    ],
  },
];
