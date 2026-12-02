import { AppLanguage } from '../context/LanguageContext';

export type DirectionId =
  | 'tourism'
  | 'services'
  | 'transport'
  | 'residents'
  | 'dining'
  | 'education'
  | 'events'
  | 'classifieds';

export interface DirectionSummary {
  id: DirectionId;
  num: string;
  title: Record<AppLanguage, string>;
  shortDesc: Record<AppLanguage, string>;
  highlights: Record<AppLanguage, string[]>;
}

export const EIGHT_DIRECTIONS: DirectionSummary[] = [
  {
    id: 'tourism',
    num: '01',
    title: { uz: 'Turizm', ru: 'Туризм', en: 'Tourism' },
    shortDesc: {
      uz: 'Diqqatga sazovor joylar, dam olish maskanlari, tog\' va ot sayohatlari, marshrutlar.',
      ru: 'Достопримечательности, зоны отдыха, горные и конные прогулки, маршруты.',
      en: 'Sights, mountain resorts, horseback tours, guides, and ready routes.'
    },
    highlights: {
      uz: ['Diqqatga sazovor joylar', 'Mehmonxonalar', 'Tog\' va ot sayohati', 'Onlayn bron'],
      ru: ['Достопримечательности', 'Отели и курорты', 'Горные и конные туры', 'Онлайн-бронь'],
      en: ['Landmarks', 'Hotels & Resorts', 'Mountain & Horse Tours', 'Online Booking']
    }
  },
  {
    id: 'services',
    num: '02',
    title: { uz: 'Xizmatlar', ru: 'Услуги', en: 'Services' },
    shortDesc: {
      uz: 'Sartaroshxona, go\'zallik saloni, avtoservis, usta, dorixona va do\'konlar.',
      ru: 'Парикмахерские, салоны красоты, автосервис, мастера, аптеки и магазины.',
      en: 'Barbers, salons, auto repair, handymen, pharmacies, and local shops.'
    },
    highlights: {
      uz: ['Sartarosh va salon', 'Avtoservis va usta', 'Dorixona va do\'kon', 'Kafe va restoran'],
      ru: ['Салоны и стрижка', 'Автосервис и ремонт', 'Аптеки и магазины', 'Кафе и рестораны'],
      en: ['Barbers & Salons', 'Auto & Repair', 'Pharmacies & Shops', 'Cafes']
    }
  },
  {
    id: 'transport',
    num: '03',
    title: { uz: 'Transport', ru: 'Транспорт', en: 'Transport' },
    shortDesc: {
      uz: 'Avtobus yo\'nalishlari, taksi xizmati, yo\'l xaritasi, masofa va jadval.',
      ru: 'Автобусные маршруты, такси, дорожная карта, расстояние и расписание.',
      en: 'Bus routes, local taxis, road map, distance calculator, and schedules.'
    },
    highlights: {
      uz: ['Avtobus yo\'nalishlari', 'Taksi xizmatlari', 'Yo\'l xaritasi', 'Jadval va masofa'],
      ru: ['Автобусы', 'Такси рядом', 'Дорожная карта', 'Расписание'],
      en: ['Bus Routes', 'Nearby Taxis', 'Road Map', 'Schedule & Distance']
    }
  },
  {
    id: 'residents',
    num: '04',
    title: { uz: 'Aholi uchun', ru: 'Для жителей', en: 'For Residents' },
    shortDesc: {
      uz: 'Mahallalar, e\'lonlar, kommunal xizmatlar, murojaat yuborish va davlat xizmatlari.',
      ru: 'Махалли, объявления, ЖКХ, отправка обращений, новости и госуслуги.',
      en: 'Neighborhoods, utilities, appeals, local news, and official e-gov links.'
    },
    highlights: {
      uz: ['Mahallalar va kommunal', 'Murojaat yuborish', 'Muhim yangiliklar', 'Davlat xizmatlari'],
      ru: ['Махалли и ЖКХ', 'Обращения жителей', 'Важные новости', 'Госуслуги'],
      en: ['Mahallas & Utilities', 'Submit Appeal', 'Local News', 'Gov Links']
    }
  },
  {
    id: 'dining',
    num: '05',
    title: { uz: 'Ovqatlanish', ru: 'Питание', en: 'Dining' },
    shortDesc: {
      uz: 'Restoran va kafelar, menyu va narxlar, yetkazib berish, stol band qilish.',
      ru: 'Рестораны и кафе, меню и цены, доставка еды, бронирование столиков и отзывы.',
      en: 'Restaurants & cafes, menus with prices, delivery, table booking, and ratings.'
    },
    highlights: {
      uz: ['Restoran va kafelar', 'Menyu va narxlar', 'Stol band qilish', 'Baholar va yetkazish'],
      ru: ['Кафе и рестораны', 'Меню и цены', 'Бронь столика', 'Доставка и отзывы'],
      en: ['Restaurants', 'Menu & Prices', 'Table Booking', 'Delivery & Ratings']
    }
  },
  {
    id: 'education',
    num: '06',
    title: { uz: "Ta'lim", ru: 'Образование', en: 'Education' },
    shortDesc: {
      uz: 'O\'quv markazlari, til kurslari, maktablar, sport to\'garaklari va tanlovlar.',
      ru: 'Учебные центры, языковые курсы, школы, спортивные секции и конкурсы.',
      en: 'Learning centers, language courses, schools, sports clubs, and youth projects.'
    },
    highlights: {
      uz: ['O\'quv markazlari', 'Til kurslari', 'Maktablar', 'Sport va loyihalar'],
      ru: ['Учебные центры', 'Языковые курсы', 'Школы', 'Спорт и проекты'],
      en: ['Learning Centers', 'Language Courses', 'Schools', 'Sports & Youth']
    }
  },
  {
    id: 'events',
    num: '07',
    title: { uz: 'Tadbirlar', ru: 'Мероприятия', en: 'Events' },
    shortDesc: {
      uz: 'Konsertlar, festivallar, sport musobaqalari, ko\'rgazmalar va dam olish tadbirlari.',
      ru: 'Концерты, фестивали, спортивные турниры, выставки и мероприятия выходного дня.',
      en: 'Concerts, festivals, sports competitions, exhibitions, and weekend gatherings.'
    },
    highlights: {
      uz: ['Konsert va festivallar', 'Sport musobaqalari', 'Ko\'rgazmalar', 'Dam olish kunlari'],
      ru: ['Концерты и фестивали', 'Спорт и турниры', 'Выставки', 'Выходные дни'],
      en: ['Concerts & Festivals', 'Sports Events', 'Exhibitions', 'Weekend Events']
    }
  },
  {
    id: 'classifieds',
    num: '08',
    title: { uz: "E'lonlar va savdo", ru: 'Объявления и торговля', en: 'Classifieds & Trade' },
    shortDesc: {
      uz: 'Ish o\'rinlari, uy-joy ijarasi, mahalliy va fermer mahsulotlari, savdo e\'lonlari.',
      ru: 'Вакансии, аренда жилья, фермерские и местные товары, объявления купли-продажи.',
      en: 'Jobs, housing rentals, local & farmer goods, and buy/sell listings.'
    },
    highlights: {
      uz: ['Ish o\'rinlari', 'Uy-joy ijarasi', 'Fermer mahsulotlari', 'Sotuv va xarid'],
      ru: ['Вакансии', 'Аренда жилья', 'Продукты фермеров', 'Купля и продажа'],
      en: ['Jobs', 'Rentals', 'Farmer Goods', 'Buy & Sell']
    }
  }
];

export const TOURISM_ITEMS = [
  {
    id: 'tour-quyosh',
    type: 'sight' as const,
    name: {
      uz: 'Katta Quyosh Pechi (Quyosh instituti)',
      ru: 'Большая Солнечная Печь (Институт Солнца)',
      en: 'Big Solar Furnace Complex'
    },
    location: 'Parkent tumani, Quyosh shaharchasi',
    duration: '2–3 soat',
    priceText: '25 000 so\'m dan',
    desc: {
      uz: 'Dunyoda sanoqli bo\'lgan ulkan geliostat maydoni va tog\' manzarasiga ega ilmiy-turistik majmua.',
      ru: 'Уникальный научно-туристический комплекс с полем гелиостатов и панорамой гор.',
      en: 'Historic heliostat mirror complex with panoramic foothill views and guided tours.'
    }
  },
  {
    id: 'tour-kumushkon',
    type: 'route' as const,
    name: {
      uz: 'Kumushkon — Chashma ziyoratgohi va tog\' marshruti',
      ru: 'Кумышкан — родник Чашма и горный маршрут',
      en: 'Kumushkon — Chashma Spring & Mountain Trail'
    },
    location: 'Kumushkon qishlog\'i, Parkent',
    duration: '1 kun (marshrut)',
    priceText: 'Gid bilan 150 000 so\'m',
    desc: {
      uz: 'Musaffo tog\' havosi, Chashma bulog\'i, chinorlar soyasi va oilaviy dam olish uylari bo\'ylab tayyor marshrut.',
      ru: 'Готовый маршрут через родник Чашма, вековые чинары и горные гостевые дома.',
      en: 'Ready full-day route covering Chashma spring, century-old plane trees, and guesthouses.'
    }
  },
  {
    id: 'tour-horse',
    type: 'activity' as const,
    name: {
      uz: 'So\'qoq adirlarida ot sayohati va foto-tur',
      ru: 'Конная прогулка по предгорьям Сукока',
      en: 'Sukok Foothills Horseback Riding Tour'
    },
    location: 'So\'qoq, Parkent',
    duration: '1.5 – 2 soat',
    priceText: '120 000 so\'m',
    desc: {
      uz: 'Yo\'lboshchi hamrohligida xavfsiz otda sayr qilish, archazor va buloq bo\'ylarini tomosha qilish.',
      ru: 'Безопасная верховая прогулка с инструктором среди арчовых склонов и родников.',
      en: 'Guided horseback riding across juniper hills and clear mountain streams.'
    }
  },
  {
    id: 'tour-nevich',
    type: 'resort' as const,
    name: {
      uz: 'Nevich va Zarkent oilaviy dam olish maskanlari',
      ru: 'Семейные зоны отдыха Невич и Заркент',
      en: 'Nevich & Zarkent Mountain Retreats'
    },
    location: 'Nevich / Zarkent, Parkent',
    duration: 'Dam olish kuni',
    priceText: '350 000 so\'m / kun',
    desc: {
      uz: 'Yozgi tapchanlar, salqin soy bo\'yi va oilaviy kottejlar — oldindan onlayn bron qilish imkoniyati.',
      ru: 'Прохладные топчаны у речки и семейные коттеджи с возможностью онлайн-бронирования.',
      en: 'Riverside wooden pavilions and family cottages available for online booking.'
    }
  }
];

export const SERVICE_ITEMS = [
  {
    id: 'srv-barber',
    category: 'Sartaroshxona',
    name: 'Parkent Markaziy Barbershop & Sartaroshxona',
    address: 'Alisher Navoiy ko\'chasi, 18',
    hours: '08:30 – 21:00',
    phone: '+998 90 412 11 22',
    mapQuery: 'Parkent barbershop sartaroshxona'
  },
  {
    id: 'srv-beauty',
    category: "Go'zallik salonlari",
    name: 'Bahor Go\'zallik Saloni',
    address: 'Markaziy bozor yonida, Parkent',
    hours: '09:00 – 20:00',
    phone: '+998 93 520 44 10',
    mapQuery: 'Parkent beauty salon'
  },
  {
    id: 'srv-auto',
    category: 'Avtoservis',
    name: 'Parkent Avto-Master (Shina, moy, diagnostika)',
    address: 'Toshkent – Parkent kirish yo\'li',
    hours: '08:00 – 22:00',
    phone: '+998 99 310 88 00',
    mapQuery: 'Parkent avtoservis'
  },
  {
    id: 'srv-repair',
    category: "Usta va ta'mirlash xizmatlari",
    name: 'Tezkor Uy Ustasi (Santexnik, Elektrik, Konditsioner)',
    address: 'Parkent tumani bo\'ylab chaqiruv',
    hours: '08:00 – 20:00',
    phone: '+998 91 775 30 90',
    mapQuery: 'Parkent tumani'
  },
  {
    id: 'srv-cafe',
    category: 'Kafe va restoranlar',
    name: 'So\'qoq Shashlik va Milliy Taomlar',
    address: 'So\'qoq yo\'nalishi, Parkent',
    hours: '09:00 – 23:00',
    phone: '+998 90 915 70 70',
    mapQuery: 'Parkent restoran'
  },
  {
    id: 'srv-pharmacy',
    category: "Dorixona va do'konlar",
    name: '24/7 Parkent Shifo Dorixonasi & Oziq-ovqat',
    address: 'Shifoxona ro\'parasida, Parkent',
    hours: '24 soat',
    phone: '+998 70 722 14 03',
    mapQuery: 'Parkent dorixona'
  }
];

export const BUS_ROUTES = [
  {
    id: 'bus-tashkent',
    route: 'Parkent — Toshkent (Qo\'yliq / Mashinasozlar)',
    interval: 'Har 15–20 daqiqada',
    firstLast: '06:00 – 20:30',
    duration: '~45 daqiqa',
    fare: '10 000 so\'m'
  },
  {
    id: 'bus-kumushkon',
    route: 'Parkent Markaz — Kumushkon',
    interval: 'Har 30 daqiqada',
    firstLast: '06:30 – 19:30',
    duration: '~25 daqiqa',
    fare: '5 000 so\'m'
  },
  {
    id: 'bus-soqoq',
    route: 'Parkent Markaz — So\'qoq',
    interval: 'Har 30 daqiqada',
    firstLast: '06:30 – 19:30',
    duration: '~30 daqiqa',
    fare: '6 000 so\'m'
  },
  {
    id: 'bus-zarkent',
    route: 'Parkent Markaz — Zarkent — Nomdanak',
    interval: 'Har 40 daqiqada',
    firstLast: '07:00 – 19:00',
    duration: '~20 daqiqa',
    fare: '4 000 so\'m'
  }
];

export const RESIDENT_INFO = {
  mahallas: [
    'Markaziy MFY',
    'Kumushkon MFY',
    'So\'qoq MFY',
    'Zarkent MFY',
    'Nomdanak MFY',
    'Hisorak MFY',
    'Boyqozon MFY',
    'Qoraqalpoq MFY'
  ],
  utilities: [
    { name: 'Elektr tarmoqlari (dispetcher)', phone: '1154 / +998 70 722 11 00', hours: '24 soat' },
    { name: 'Parkent tuman Gaz ta\'minoti', phone: '104 / +998 70 722 12 04', hours: '24 soat' },
    { name: 'Ichimlik suvi va kanalizatsiya', phone: '1255 / +998 70 722 18 33', hours: '08:00 – 20:00' },
    { name: 'Tez tibbiy yordam / Yong\'in xavfsizligi', phone: '103 / 101 / 102', hours: '24 soat' }
  ],
  officialLinks: [
    { label: 'my.gov.uz — Yagona interaktiv davlat xizmatlari', url: 'https://my.gov.uz' },
    { label: 'pm.gov.uz — Virtual qabulxona', url: 'https://pm.gov.uz' },
    { label: 'soliq.uz — Soliq xizmatlari portali', url: 'https://soliq.uz' },
    { label: 'lex.uz — Qonunchilik hujjatlari milliy bazasi', url: 'https://lex.uz' }
  ]
};

export const DINING_PLACES = [
  {
    id: 'din-chinor',
    name: 'Chinor Tagida Milliy Taomlar',
    area: 'Kumushkon yo\'li, Parkent',
    rating: '4.9',
    reviews: 142,
    delivery: true,
    menu: [
      { item: 'Ko\'katli So\'qoq somsa', price: '12 000 so\'m' },
      { item: 'Tandir qo\'y go\'shti (1 kg)', price: '185 000 so\'m' },
      { item: 'Parkent palovi (1 porsiya)', price: '35 000 so\'m' }
    ]
  },
  {
    id: 'din-soqoq',
    name: 'So\'qoq Shashlik & Choyxona',
    area: 'So\'qoq qishlog\'i, Parkent',
    rating: '4.8',
    reviews: 98,
    delivery: true,
    menu: [
      { item: 'Qiyma / Jigar shashlik', price: '22 000 so\'m' },
      { item: 'Mastava va ko\'za sho\'rva', price: '30 000 so\'m' },
      { item: 'Tog\' giyohli choynak choy', price: '15 000 so\'m' }
    ]
  },
  {
    id: 'din-family',
    name: 'Parkent Family Cafe & Pizzeria',
    area: 'Parkent markazi, Navoiy ko\'chasi',
    rating: '4.7',
    reviews: 76,
    delivery: true,
    menu: [
      { item: 'Peperoni / Margarita pitsa', price: '65 000 so\'m' },
      { item: 'Tovuq burger va fri', price: '38 000 so\'m' },
      { item: 'Tabiiy uzum sharbati (1 L)', price: '25 000 so\'m' }
    ]
  }
];

export const EDUCATION_ITEMS = [
  {
    id: 'edu-it',
    category: "O'quv markazlari",
    title: 'Parkent IT & Matematika Akademiyasi',
    details: 'Dasturlash, kompyuter savodxonligi va DTM matematika tayyorlov kurslari (7–18 yosh va kattalar).',
    schedule: 'Dush – Shan · 09:00 – 19:00'
  },
  {
    id: 'edu-lang',
    category: 'Til kurslari',
    title: 'Parkent Lingvo (Ingliz, Rus, Koreys tillari)',
    details: 'IELTS, CEFR va boshlang\'ich so\'zlashuv guruhlari kichik guruhlarda olib boriladi.',
    schedule: 'Haftada 3 kun · 2 soatdan'
  },
  {
    id: 'edu-schools',
    category: "Maktablar haqida ma'lumot",
    title: 'Parkent tuman umumta\'lim maktablari va ixtisoslashtirilgan maktab',
    details: '1-son, 5-son, 14-son maktablar hamda Parkent ixtisoslashtirilgan maktab qabul sanalari va manzillari.',
    schedule: 'Dush – Shan · 08:00 – 17:00'
  },
  {
    id: 'edu-sport',
    category: "Sport to'garaklari",
    title: 'Parkent Bolalar va O\'smirlar Sport Maktabi',
    details: 'Futbol, milliy kurash, dzyudo, shaxmat va yengil atletika mashg\'ulotlari.',
    schedule: 'Har kuni · 14:00 – 19:00'
  },
  {
    id: 'edu-youth',
    category: 'Yoshlar loyihalari va tanlovlar',
    title: 'Parkent Yoshlar Markazi — Startap va kitobxonlik tanlovlari',
    details: 'Yoshlar tashabbuslari, "Yosh kitobxon" bellashuvlari va bepul kovorking maydoni.',
    schedule: 'Dush – Jum · 09:00 – 18:00'
  }
];

export const EVENT_ITEMS = [
  {
    id: 'evt-uzum',
    category: 'Festivallar',
    title: 'Parkent Kuzgi Uzum va Qishloq Xo\'jaligi Yarmarkasi',
    date: 'Har shanba – yakshanba · 08:00',
    place: 'Parkent Markaziy Maydoni',
    desc: 'Mahalliy bog\'bonlarning uzum, asal, quruq meva va milliy taomlari ko\'rgazma-savdosi.'
  },
  {
    id: 'evt-concert',
    category: 'Konsertlar',
    title: 'Parkent Madaniyat Markazida Jonli Ijro Oqshomi',
    date: 'Shanba · 18:00',
    place: 'Tuman Madaniyat Saroyi',
    desc: 'Oila a\'zolari va mehmonlar uchun milliy hamda estrada qo\'shiqlari konsert dasturi.'
  },
  {
    id: 'evt-sport',
    category: 'Sport musobaqalari',
    title: 'Mahallalararo Mini-Futbol va Kurash Turniri',
    date: 'Yakshanba · 10:00',
    place: 'Parkent Markaziy Stadioni',
    desc: 'Tuman yoshlari o\'rtasida ochiq sport musobaqasi va g\'oliblarni taqdirlash marosimi.'
  },
  {
    id: 'evt-craft',
    category: "Ko'rgazmalar",
    title: 'Kulolchilik va Hunarmandlar Ko\'rgazmasi',
    date: 'Juma – Yakshanba · 10:00 – 17:00',
    place: 'Kumushkon Hunarmandlar Markazi',
    desc: 'Yog\'och o\'ymakorligi, sopol idishlar va mahalliy ustalar bilan master-klasslar.'
  }
];

export const CLASSIFIED_ITEMS = [
  {
    id: 'cls-job1',
    kind: "Ish o'rinlari",
    title: 'Oziq-ovqat do\'koniga sotuvchi-kassir kerak',
    priceOrSalary: '3 500 000 – 4 500 000 so\'m / oy',
    location: 'Parkent markazi',
    contact: '+998 90 555 20 10'
  },
  {
    id: 'cls-rent1',
    kind: 'Uy-joy ijarasi',
    title: 'Kumushkonda 4 xonali oilaviy hovli uzoq muddatga ijaraga',
    priceOrSalary: '3 200 000 so\'m / oy',
    location: 'Kumushkon MFY',
    contact: '+998 93 610 12 88'
  },
  {
    id: 'cls-farm1',
    kind: 'Fermerlar mahsulotlari',
    title: 'Toza Parkent tog\' asali va sarxil olma ulgurji / chakana',
    priceOrSalary: 'Kelishilgan narxda',
    location: 'Zarkent qishlog\'i',
    contact: '+998 99 840 33 45'
  },
  {
    id: 'cls-sale1',
    kind: 'Sotuv va xarid',
    title: 'Issiqxona uchun tomchilatib sug\'orish to\'plami sotiladi',
    priceOrSalary: '1 450 000 so\'m',
    location: 'Nomdanak, Parkent',
    contact: '+998 91 402 90 15'
  }
];
