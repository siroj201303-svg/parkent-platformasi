export type IllustrationKey =
  | 'tea'
  | 'walnut'
  | 'apricot'
  | 'grape'
  | 'grocery'
  | 'clothing'
  | 'electronics'
  | 'home'
  | 'pharmacy'
  | 'generic';

export interface NewsArticle {
  id: string;
  title: string;
  category: 'Jamiyat' | 'Qishloq xo\'jaligi' | 'Turizm' | 'Iqtisodiyot';
  date: string;
  readTime: string;
  author: string;
  summary: string;
  content: string[];
  image?: string;
  imageAlt?: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  seller: string;
  tag?: string;
  description: string;
  image?: string;
  imageAlt?: string;
  illustrationKey?: IllustrationKey;
  inStock?: boolean;
}

export interface TaxiUnit {
  id: string;
  driverName: string;
  carModel: string;
  plateNumber: string;
  tariff: 'Ekonom' | 'Komfort' | 'Tog\' yo\'li 4x4';
  baseFare: number;
  perKmRate: number;
  position: { lat: number; lng: number };
  rating: number;
  isAvailable?: boolean;
}

export const DEFAULT_STORE_CATEGORIES = [
  'Barchasi',
  "Uy, bog' va avto",
  'Mebel',
  'Turizm, baliq ovi va ovchilik',
  'Elektronika',
  'Maishiy texnika',
  'Kiyim',
  'Poyabzallar',
  'Aksessuarlar',
  "Go'zallik va parvarish",
  'Salomatlik',
  "Uy-ro'zg'or buyumlari",
  "Qurilish va ta'mirlash",
  'Avtotovarlar',
  'Bolalar tovarlari',
  "O'yinchoqlar",
  'Xobbi va ijod',
  'Sport va hordiq',
  'Oziq-ovqat mahsulotlari',
  'Maishiy kimyoviy moddalar',
  'Kanselyariya tovarlari',
  'Hayvonlar uchun tovarlar',
  'Kitoblar',
  "Dacha, bog' va tomorqa",
  'Reabilitatsiya uchun subsidiyalangan mahsulotlar',
  'Hayvonlar',
  'Asal va shirinliklar',
  'Quruq mevalar',
  'Meva va sabzavotlar',
  'Choy va giyohlar',
  "Kulolchilik va sovg'alar",
  'Boshqa mahsulotlar'
] as const;

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-uzum-festivali',
    title: 'Parkent bog\'larida kuzgi uzum yig\'im-terimi va eksport mavsumi qizg\'in pallada',
    category: 'Qishloq xo\'jaligi',
    date: '2 dekabr, 2026',
    readTime: '4 daqiqa',
    author: 'Dilshod Karimov',
    summary:
      'Parkent tumanining tog\'oldi hududlarida yetishtirilgan Rizamat, Qora kishmish va Husayni uzum navlari ichki bozor hamda qo\'shni davlatlarga muntazam yetkazib berilmoqda.',
    content: [
      'Parkent tumani iqlimi va unumdor tog\'oldi tuprog\'i uzumchilik uchun alohida qulaylik yaratadi. Joriy mavsumda mahalliy fermer xo\'jaliklari tomchilatib sug\'orish tizimlarini kengaytirish orqali hosildorlikni sezilarli oshirdi.',
      'Dehqonlarning ta\'kidlashicha, sarxil uzumlar maxsus sovutkichli omborxonalarda saqlanib, qish oylarida ham poytaxt hamda viloyat bozorlariga sifatli holatda chiqarilmoqda.',
      'Bundan tashqari, kichik oilaviy xo\'jaliklar mayiz va tabiiy uzum shinni mahsulotlarini bevosita onlayn savdo maydonchalari orqali xaridorlarga taklif etmoqda.'
    ],
    image: '/src/assets/images/news_parkent_grapes_1796207735169.jpg',
    imageAlt: 'Parkent bozorida yog\'och qutilardagi sarxil uzumlar'
  },
  {
    id: 'news-quyosh-pechi',
    title: 'Katta Quyosh Pechi ilmiy majmuasiga sayyohlar oqimi yil sayin ortib bormoqda',
    category: 'Turizm',
    date: '30 noyabr, 2026',
    readTime: '5 daqiqa',
    author: 'Nigora Tursunova',
    summary:
      'Parkent yaqinidagi "Quyosh" ilmiy-ishlab chiqarish majmuasida ekskursiyalar jadvali yangilandi va mehmonlar uchun zamonaviy kuzatuv maydonchalari tayyorlandi.',
    content: [
      'Dunyoda sanoqli bo\'lgan Katta Quyosh Pechi nafaqat ilmiy tadqiqotlar markazi, balki Toshkent viloyatining eng diqqatga sazovor sayyohlik maskanlaridan biri hisoblanadi.',
      'Yangi mavsumda tashrif buyuruvchilar uchun geliostatlar maydoni va parabolik ko\'zgu tizimining ishlash tamoyili haqida o\'zbek, rus va ingliz tillarida batafsil ma\'lumot beruvchi gid xizmati kengaytirildi.',
      'Majmuaga yaqin qishloqlarda oilaviy mehmon uylari va milliy taomlar maskanlari soni ko\'payib, mahalliy aholi uchun yangi ish o\'rinlari yaratilmoqda.'
    ],
    image: '/src/assets/images/news_parkent_solar_1796207734952.jpg',
    imageAlt: 'Parkent tog\'lari bag\'ridagi Katta Quyosh Pechi majmuasi'
  },
  {
    id: 'news-transport-yollari',
    title: 'Parkent markazi va tog\'li qishloqlar o\'rtasida ichki yo\'llar hamda bekatlar yangilanmoqda',
    category: 'Jamiyat',
    date: '28 noyabr, 2026',
    readTime: '3 daqiqa',
    author: 'Azizbek Normatov',
    summary:
      'Tuman markazini So\'qoq, Zarkent va Kumushkon yo\'nalishlari bilan bog\'lovchi asosiy ko\'chalarda asfaltlash va tungi yoritish ishlari bosqichma-bosqich yakunlanmoqda.',
    content: [
      'Yo\'l infratuzilmasini yaxshilash dasturi doirasida piyodalar o\'tish joylari xavfsizligi kuchaytirilib, jamoat transporti va mahalliy taksi xizmatlari uchun qulay to\'xtash joylari tashkil etilmoqda.',
      'Dam olish kunlari poytaxtdan keluvchi sayyohlar oqimi ko\'payishini inobatga olib, asosiy chorrahalarda yo\'l belgilari to\'liq yangilandi.'
    ]
  },
  {
    id: 'news-hunarmandchilik',
    title: 'Mahalliy kulolchilik va bog\'dorchilik mahsulotlari uchun raqamli savdo yarmarkasi ochildi',
    category: 'Iqtisodiyot',
    date: '25 noyabr, 2026',
    readTime: '3 daqiqa',
    author: 'Madina Alimova',
    summary:
      'Parkentlik hunarmandlar va asalarichilar o\'z mahsulotlarini vositachilarsiz to\'g\'ridan-to\'g\'ri tuman hamda shahar xaridorlariga yetkazish imkoniyatiga ega bo\'ldi.',
    content: [
      'Yangi raqamli savdo tashabbusi kichik tadbirkorlarning mahsulotlarini qadoqlash va tezkor yetkazib berish tizimini yo\'lga qo\'yishga qaratilgan.',
      'Xaridorlar endi tog\' asali, quruq mevalar, sopol idishlar va ko\'chatlarni uydan chiqmasdan buyurtma qilishlari mumkin.'
    ]
  },
  {
    id: 'news-kumushkon-ekoturizm',
    title: 'Kumushkon va So\'qoq yo\'nalishida qishki ekoturizm hamda sog\'lomlashtirish maskanlari tayyor',
    category: 'Turizm',
    date: '21 noyabr, 2026',
    readTime: '4 daqiqa',
    author: 'Sardorbek Rustamov',
    summary:
      'Toza tog\' havosi, buloq suvlari va shinam mehmonxonalar qishki mavsumda ham mehmonlarni qabul qilish uchun barcha sharoitlarni hozirladi.',
    content: [
      'Dam olish maskanlarida isitish tizimlari to\'liq tekshiruvdan o\'tkazilib, oilaviy sayohatlar uchun maxsus dam olish paketlari taqdim etilmoqda.',
      'Sayyohlar xaritalar orqali yaqin atrofdagi mehmonxonalar, do\'konlar va taksi yo\'nalishlarini osonlik bilan topishlari mumkin.'
    ]
  }
];

export const STORE_PRODUCTS: StoreProduct[] = [];

export const DEFAULT_TAXIS: TaxiUnit[] = [
  {
    id: 'taxi-1',
    driverName: 'Sherzod Aliyev',
    carModel: 'Chevrolet Cobalt · Oq',
    plateNumber: '10 A 412 KA',
    tariff: 'Ekonom',
    baseFare: 6000,
    perKmRate: 2500,
    position: { lat: 41.2986, lng: 69.6713 },
    rating: 4.9,
    isAvailable: true
  },
  {
    id: 'taxi-2',
    driverName: 'Baxtiyor Qodirov',
    carModel: 'Chevrolet Lacetti · Kulrang',
    plateNumber: '10 M 804 DA',
    tariff: 'Komfort',
    baseFare: 8000,
    perKmRate: 3200,
    position: { lat: 41.2908, lng: 69.6812 },
    rating: 4.8,
    isAvailable: true
  },
  {
    id: 'taxi-3',
    driverName: 'Otabek Mirzayev',
    carModel: 'BYD Song Plus · Qora',
    plateNumber: '10 E 219 SA',
    tariff: 'Komfort',
    baseFare: 8000,
    perKmRate: 3200,
    position: { lat: 41.3012, lng: 69.6795 },
    rating: 5.0,
    isAvailable: true
  },
  {
    id: 'taxi-4',
    driverName: 'Umidjon Rasulov',
    carModel: 'Chevrolet Tracker · Kumush',
    plateNumber: '10 T 557 RA',
    tariff: 'Tog\' yo\'li 4x4',
    baseFare: 12000,
    perKmRate: 4500,
    position: { lat: 41.2870, lng: 69.6702 },
    rating: 4.9,
    isAvailable: true
  }
];
