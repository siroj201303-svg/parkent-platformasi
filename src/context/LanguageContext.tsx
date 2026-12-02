import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'uz' | 'ru' | 'en';

interface TranslationBundle {
  brand: string;
  nav: {
    directions: string;
    news: string;
    store: string;
    taxis: string;
    map: string;
    hotels: string;
    shops: string;
    admin: string;
    manage: string;
    cart: string;
  };
  a11y: {
    largeFont: string;
    normalFont: string;
    voiceRead: string;
    voiceStop: string;
    voiceMic: string;
    voiceListening: string;
    voiceHint: string;
  };
  hub: {
    kicker: string;
    title: string;
    subtitle: string;
    openBtn: string;
    backAll: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    openStoreBtn: string;
    openMapBtn: string;
    photoCaption: string;
  };
  quickCards: {
    taxisTitle: string;
    taxisDesc: string;
    hotelsTitle: string;
    hotelsDesc: string;
    shopsTitle: string;
    shopsDesc: string;
    storeTitle: string;
    storeDesc: string;
  };
  store: {
    kicker: string;
    title: string;
    windowKicker: string;
    windowTitle: string;
    backHome: string;
    openSeparateWindow: string;
    searchPlaceholder: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    addProductBtn: string;
    emptyMsg: string;
    noProductsMsg: string;
    showAllBtn: string;
    outOfStock: string;
    addToCartBtn: string;
    quantityLabel: string;
    addWithPrice: string;
    categoriesTitle: string;
    totalFound: string;
    addedToastSuffix: string;
    openCart: string;
  };
  news: {
    kicker: string;
    title: string;
    searchPlaceholder: string;
    addNewsBtn: string;
    readMore: string;
    emptyMsg: string;
  };
  map: {
    kicker: string;
    title: string;
    addTaxiBtn: string;
    tabTaxis: string;
    tabHotels: string;
    tabShops: string;
    tabExplore: string;
  };
  footer: {
    brandFull: string;
    subtitle: string;
  };
}

const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  uz: {
    brand: 'Parkent',
    nav: {
      directions: "Yo'nalishlar",
      news: 'Yangiliklar',
      store: "Veb-do'kon",
      taxis: 'Taksilar',
      map: 'Xarita',
      hotels: 'Mehmonxonalar',
      shops: "Do'konlar",
      admin: 'Admin panel',
      manage: 'Boshqaruv',
      cart: 'Savat'
    },
    a11y: {
      largeFont: 'Katta shrift (A+)',
      normalFont: 'Oddiy shrift',
      voiceRead: 'Ovozli yordamchi',
      voiceStop: "Ovozni to'xtatish",
      voiceMic: 'Ovoz bilan ochish',
      voiceListening: 'Tinglanmoqda...',
      voiceHint: 'Xush kelibsiz! Parkent platformasida kerakli bo‘limni katta tugmalar orqali tanlang: Turizm, Xizmatlar, Transport, Aholi uchun, Ovqatlanish, Ta’lim, Tadbirlar yoki E’lonlar va savdo.'
    },
    hub: {
      kicker: "8 ta asosiy yo'nalish · Har bir yosh uchun qulay",
      title: "Sizga qaysi xizmat kerak?",
      subtitle: "Kerakli bo'limni bosing — barcha ma'lumotlar, buyurtma va xarita bir zumda ochiladi.",
      openBtn: 'Ochish',
      backAll: "Barcha 8 yo'nalishga qaytish"
    },
    hero: {
      kicker: 'Parkent tumani · Toshkent viloyati',
      title: 'Parkentning barcha xizmatlari bitta qulay oynada',
      subtitle:
        "7 yoshdan 70 yoshgacha hamma uchun sodda va tushunarli: turizm, xizmatlar, transport, aholi murojaatlari, ovqatlanish, ta'lim, tadbirlar va savdo.",
      openStoreBtn: "Veb-do'konni ochish",
      openMapBtn: 'Xarita va taksilar',
      photoCaption: "Chotqol tog' etaklari · Parkent vodiysi"
    },
    quickCards: {
      taxisTitle: 'Yaqin taksilar',
      taxisDesc: 'Joylashuvingiz atrofidagi taksilar va masofa bo\'yicha aniq narx',
      hotelsTitle: 'Mehmonxonalar',
      hotelsDesc: 'Parkent, Kumushkon va So\'qoq hududidagi dam olish maskanlari',
      shopsTitle: 'Do\'konlar va xarita',
      shopsDesc: 'Oziq-ovqat do\'konlari, dorixonalar va savdo markazlari xaritasi',
      storeTitle: 'Veb-do\'kon (Alohida oyna)',
      storeDesc: 'O\'yinchoqlar, kiyimlar, oziq-ovqat va maishiy texnikalar do\'koni'
    },
    store: {
      kicker: 'Parkent Veb-do\'kon · Barcha mahsulotlar to\'plami',
      title: 'O\'yinchoqlar, kiyim-kechak, oziq-ovqat va maishiy texnika',
      windowKicker: 'Parkent Veb-do\'kon · Alohida savdo oynasi',
      windowTitle: 'Barcha mahsulotlar katalogi',
      backHome: 'Asosiy sahifaga qaytish',
      openSeparateWindow: 'Alohida do\'kon oynasini ochish',
      searchPlaceholder: 'Mahsulot qidirish...',
      sortPopular: 'Ommabop',
      sortPriceAsc: 'Arzonidan qimmatiga',
      sortPriceDesc: 'Qimmatidan arzoniga',
      addProductBtn: 'Mahsulot qo\'shish',
      emptyMsg: 'Ushbu toifa yoki qidiruv bo\'yicha mahsulot topilmadi.',
      noProductsMsg: 'Hozircha veb-do\'konga mahsulotlar joylanmagan. Admin panel orqali mahsulotlarni o\'zingiz qo\'shishingiz mumkin.',
      showAllBtn: 'Barcha mahsulotlarni ko\'rish',
      outOfStock: 'Tugagan',
      addToCartBtn: 'Savatga',
      quantityLabel: 'Miqdor:',
      addWithPrice: 'Savatga qo\'shish',
      categoriesTitle: 'Toifalar',
      totalFound: 'ta mahsulot',
      addedToastSuffix: 'savatga qo\'shildi',
      openCart: 'Ochish'
    },
    news: {
      kicker: 'Parkent News · Tuman hayoti',
      title: 'Parkentning so\'nggi yangiliklari va voqealari',
      searchPlaceholder: 'Yangilik qidirish...',
      addNewsBtn: 'Yangilik qo\'shish',
      readMore: 'To\'liq o\'qish',
      emptyMsg: 'Qidiruv bo\'yicha yangiliklar topilmadi.'
    },
    map: {
      kicker: 'Parkent Xaritasi · Jonli geolokatsiya va xizmatlar',
      title: 'Yaqin taksilar, mehmonxonalar va do\'konlar xaritasi',
      addTaxiBtn: 'Taksi qo\'shish',
      tabTaxis: 'Yaqin taksilar',
      tabHotels: 'Mehmonxonalar',
      tabShops: 'Do\'konlar',
      tabExplore: 'Parkent xaritasi'
    },
    footer: {
      brandFull: 'Parkent Platformasi',
      subtitle: 'Parkent tumani yangiliklari, veb-do\'kon, taksilar va xarita · 2026'
    }
  },
  ru: {
    brand: 'Parkent',
    nav: {
      directions: 'Направления',
      news: 'Новости',
      store: 'Веб-магазин',
      taxis: 'Такси',
      map: 'Карта',
      hotels: 'Отели',
      shops: 'Магазины',
      admin: 'Админ панель',
      manage: 'Управление',
      cart: 'Корзина'
    },
    a11y: {
      largeFont: 'Крупный шрифт (A+)',
      normalFont: 'Обычный шрифт',
      voiceRead: 'Голосовой помощник',
      voiceStop: 'Остановить голос',
      voiceMic: 'Открыть голосом',
      voiceListening: 'Слушаю...',
      voiceHint: 'Добро пожаловать на платформу Паркента! Выберите нужный раздел: Туризм, Услуги, Транспорт, Для жителей, Питание, Образование, Мероприятия или Объявления и торговля.'
    },
    hub: {
      kicker: '8 основных направлений · Просто и понятно для всех',
      title: 'Какой сервис вам нужен?',
      subtitle: 'Нажмите на нужную кнопку — маршруты, цены, бронирование и карта откроются сразу.',
      openBtn: 'Открыть',
      backAll: 'Ко всем 8 направлениям'
    },
    hero: {
      kicker: 'Паркентский район · Ташкентская область',
      title: 'Все сервисы Паркента в одном удобном окне',
      subtitle:
        'Понятно и удобно для каждого от 7 до 70 лет: туризм, услуги, транспорт, ЖКХ и обращения, питание, образование, события и торговля.',
      openStoreBtn: 'Открыть веб-магазин',
      openMapBtn: 'Карта и такси',
      photoCaption: 'Предгорья Чаткала · Долина Паркента'
    },
    quickCards: {
      taxisTitle: 'Ближайшие такси',
      taxisDesc: 'Машины рядом с вами и точный расчёт стоимости по маршруту',
      hotelsTitle: 'Отели и зоны отдыха',
      hotelsDesc: 'Гостиницы и курорты Паркента, Кумышкана и Сукока',
      shopsTitle: 'Магазины и карта',
      shopsDesc: 'Продуктовые магазины, аптеки и торговые точки на карте',
      storeTitle: 'Веб-магазин (Отдельное окно)',
      storeDesc: 'Игрушки, одежда, продукты питания и бытовая техника'
    },
    store: {
      kicker: 'Веб-магазин Паркента · Полный каталог',
      title: 'Игрушки, одежда, продукты и бытовая техника',
      windowKicker: 'Веб-магазин Паркента · Отдельное окно покупок',
      windowTitle: 'Полный каталог товаров',
      backHome: 'Вернуться на главную',
      openSeparateWindow: 'Открыть магазин в отдельном окне',
      searchPlaceholder: 'Поиск товаров...',
      sortPopular: 'Популярные',
      sortPriceAsc: 'Сначала дешевле',
      sortPriceDesc: 'Сначала дороже',
      addProductBtn: 'Добавить товар',
      emptyMsg: 'По данной категории или запросу товары не найдены.',
      noProductsMsg: 'Товары ещё не добавлены. Вы можете добавить их самостоятельно через админ-панель.',
      showAllBtn: 'Показать все товары',
      outOfStock: 'Нет в наличии',
      addToCartBtn: 'В корзину',
      quantityLabel: 'Количество:',
      addWithPrice: 'Добавить в корзину',
      categoriesTitle: 'Категории',
      totalFound: 'товаров',
      addedToastSuffix: 'добавлено в корзину',
      openCart: 'Открыть'
    },
    news: {
      kicker: 'Parkent News · Жизнь района',
      title: 'Последние новости и события Паркента',
      searchPlaceholder: 'Поиск новостей...',
      addNewsBtn: 'Добавить новость',
      readMore: 'Читать полностью',
      emptyMsg: 'По вашему запросу новости не найдены.'
    },
    map: {
      kicker: 'Карта Паркента · Геолокация и сервисы',
      title: 'Карта ближайших такси, отелей и магазинов',
      addTaxiBtn: 'Добавить такси',
      tabTaxis: 'Такси рядом',
      tabHotels: 'Отели',
      tabShops: 'Магазины',
      tabExplore: 'Карта Паркента'
    },
    footer: {
      brandFull: 'Платформа Паркент',
      subtitle: 'Новости Паркентского района, веб-магазин, такси и карта · 2026'
    }
  },
  en: {
    brand: 'Parkent',
    nav: {
      directions: 'Services Hub',
      news: 'News',
      store: 'Web Store',
      taxis: 'Taxis',
      map: 'Map',
      hotels: 'Hotels',
      shops: 'Shops',
      admin: 'Admin Panel',
      manage: 'Manage',
      cart: 'Cart'
    },
    a11y: {
      largeFont: 'Large Text (A+)',
      normalFont: 'Standard Text',
      voiceRead: 'Voice Guide',
      voiceStop: 'Stop Voice',
      voiceMic: 'Voice Command',
      voiceListening: 'Listening...',
      voiceHint: 'Welcome to the Parkent platform. Tap any of the 8 large service buttons: Tourism, Services, Transport, Residents, Dining, Education, Events, or Classifieds and Trade.'
    },
    hub: {
      kicker: '8 Core Services · Clear for ages 7 to 70',
      title: 'What do you need today?',
      subtitle: 'Tap any direction below for instant schedules, bookings, local listings, and live maps.',
      openBtn: 'Open',
      backAll: 'Back to all 8 directions'
    },
    hero: {
      kicker: 'Parkent District · Tashkent Region',
      title: 'Every Parkent service in one clear portal',
      subtitle:
        'Simple and effortless for everyone from age 7 to 70: tourism, local services, transport, resident appeals, dining, education, events, and marketplace.',
      openStoreBtn: 'Open Web Store',
      openMapBtn: 'Map & Taxis',
      photoCaption: 'Chatkal Foothills · Parkent Valley'
    },
    quickCards: {
      taxisTitle: 'Nearby Taxis',
      taxisDesc: 'Cars around your pickup spot with clear route-based pricing',
      hotelsTitle: 'Hotels & Resorts',
      hotelsDesc: 'Stays and mountain resorts across Parkent, Kumushkon, and Sukok',
      shopsTitle: 'Shops & Live Map',
      shopsDesc: 'Grocery stores, pharmacies, and local markets on the map',
      storeTitle: 'Web Store (Dedicated Window)',
      storeDesc: 'Toys, clothing, groceries, honey, and home appliances'
    },
    store: {
      kicker: 'Parkent Web Store · Full Catalog',
      title: 'Toys, clothing, groceries, and home appliances',
      windowKicker: 'Parkent Web Store · Dedicated Storefront Window',
      windowTitle: 'All Products Catalog',
      backHome: 'Back to Home',
      openSeparateWindow: 'Open Store Window',
      searchPlaceholder: 'Search products...',
      sortPopular: 'Popular',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      addProductBtn: 'Add Product',
      emptyMsg: 'No products matched this category or search query.',
      noProductsMsg: 'No products have been added yet. You can upload products yourself via the Admin Panel.',
      showAllBtn: 'Show all products',
      outOfStock: 'Out of stock',
      addToCartBtn: 'Add to Cart',
      quantityLabel: 'Quantity:',
      addWithPrice: 'Add to Cart',
      categoriesTitle: 'Categories',
      totalFound: 'products',
      addedToastSuffix: 'added to cart',
      openCart: 'Open'
    },
    news: {
      kicker: 'Parkent News · Local Updates',
      title: 'Latest news and stories from Parkent',
      searchPlaceholder: 'Search news...',
      addNewsBtn: 'Add News',
      readMore: 'Read more',
      emptyMsg: 'No news articles matched your search.'
    },
    map: {
      kicker: 'Parkent Map · Live Geolocation & Places',
      title: 'Nearby taxis, hotels, and shops map',
      addTaxiBtn: 'Add Taxi',
      tabTaxis: 'Nearby Taxis',
      tabHotels: 'Hotels',
      tabShops: 'Shops',
      tabExplore: 'Parkent Map'
    },
    footer: {
      brandFull: 'Parkent Platform',
      subtitle: 'Parkent District news, web store, taxis & map · 2026'
    }
  }
};

const CATEGORY_LABELS: Record<string, { uz: string; ru: string; en: string }> = {
  Barchasi: { uz: 'Barchasi', ru: 'Все', en: 'All' },
  "Uy, bog' va avto": {
    uz: "Uy, bog' va avto",
    ru: 'Дом, сад и авто',
    en: 'Home, Garden & Auto'
  },
  Mebel: { uz: 'Mebel', ru: 'Мебель', en: 'Furniture' },
  'Turizm, baliq ovi va ovchilik': {
    uz: 'Turizm, baliq ovi va ovchilik',
    ru: 'Туризм, рыбалка и охота',
    en: 'Tourism, Fishing & Hunting'
  },
  Elektronika: { uz: 'Elektronika', ru: 'Электроника', en: 'Electronics' },
  'Maishiy texnika': { uz: 'Maishiy texnika', ru: 'Бытовая техника', en: 'Home Appliances' },
  Kiyim: { uz: 'Kiyim', ru: 'Одежда', en: 'Clothing' },
  'Kiyim-kechak': { uz: 'Kiyim-kechak', ru: 'Одежда', en: 'Clothing' },
  Poyabzallar: { uz: 'Poyabzallar', ru: 'Обувь', en: 'Footwear' },
  Aksessuarlar: { uz: 'Aksessuarlar', ru: 'Аксессуары', en: 'Accessories' },
  "Go'zallik va parvarish": {
    uz: "Go'zallik va parvarish",
    ru: 'Красота и уход',
    en: 'Beauty & Care'
  },
  Salomatlik: { uz: 'Salomatlik', ru: 'Здоровье', en: 'Health' },
  "Uy-ro'zg'or buyumlari": {
    uz: "Uy-ro'zg'or buyumlari",
    ru: 'Товары для дома',
    en: 'Household Goods'
  },
  "Qurilish va ta'mirlash": {
    uz: "Qurilish va ta'mirlash",
    ru: 'Строительство и ремонт',
    en: 'Construction & Repair'
  },
  Avtotovarlar: { uz: 'Avtotovarlar', ru: 'Автотовары', en: 'Auto Products' },
  'Bolalar tovarlari': {
    uz: 'Bolalar tovarlari',
    ru: 'Детские товары',
    en: 'Kids Goods'
  },
  "O'yinchoqlar": { uz: "O'yinchoqlar", ru: 'Игрушки', en: 'Toys' },
  'Xobbi va ijod': { uz: 'Xobbi va ijod', ru: 'Хобби и творчество', en: 'Hobby & Crafts' },
  'Sport va hordiq': {
    uz: 'Sport va hordiq',
    ru: 'Спорт и отдых',
    en: 'Sports & Leisure'
  },
  'Oziq-ovqat mahsulotlari': {
    uz: 'Oziq-ovqat mahsulotlari',
    ru: 'Продукты питания',
    en: 'Food & Groceries'
  },
  'Oziq-ovqat': { uz: 'Oziq-ovqat', ru: 'Продукты питания', en: 'Groceries & Food' },
  'Maishiy kimyoviy moddalar': {
    uz: 'Maishiy kimyoviy moddalar',
    ru: 'Бытовая химия',
    en: 'Household Chemicals'
  },
  'Kanselyariya tovarlari': {
    uz: 'Kanselyariya tovarlari',
    ru: 'Канцтовары',
    en: 'Stationery'
  },
  'Hayvonlar uchun tovarlar': {
    uz: 'Hayvonlar uchun tovarlar',
    ru: 'Зоотовары',
    en: 'Pet Supplies'
  },
  Kitoblar: { uz: 'Kitoblar', ru: 'Книги', en: 'Books' },
  "Dacha, bog' va tomorqa": {
    uz: "Dacha, bog' va tomorqa",
    ru: 'Дача, сад и огород',
    en: 'Dacha & Garden'
  },
  'Reabilitatsiya uchun subsidiyalangan mahsulotlar': {
    uz: 'Reabilitatsiya uchun subsidiyalangan mahsulotlar',
    ru: 'Субсидируемые товары для реабилитации',
    en: 'Subsidized Rehabilitation Goods'
  },
  Hayvonlar: { uz: 'Hayvonlar', ru: 'Животные', en: 'Animals & Livestock' },
  'Asal va shirinliklar': { uz: 'Asal va shirinliklar', ru: 'Мёд и сладости', en: 'Honey & Sweets' },
  'Quruq mevalar': { uz: 'Quruq mevalar', ru: 'Сухофрукты', en: 'Dried Fruits' },
  'Meva va sabzavotlar': { uz: 'Meva va sabzavotlar', ru: 'Фрукты и овощи', en: 'Fruits & Vegetables' },
  'Choy va giyohlar': { uz: 'Choy va giyohlar', ru: 'Чай и травы', en: 'Tea & Herbs' },
  "Kulolchilik va sovg'alar": { uz: "Kulolchilik va sovg'alar", ru: 'Керамика и подарки', en: 'Ceramics & Gifts' },
  'Dorixona va gigiyena': { uz: 'Dorixona va gigiyena', ru: 'Аптека и гигиена', en: 'Pharmacy & Care' },
  'Boshqa mahsulotlar': { uz: 'Boshqa mahsulotlar', ru: 'Другие товары', en: 'Other Products' }
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: TranslationBundle;
  translateCategory: (cat: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('parkent_lang');
      if (saved === 'uz' || saved === 'ru' || saved === 'en') {
        return saved;
      }
    } catch {
      // ignore storage failure
    }
    return 'uz';
  });

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem('parkent_lang', next);
    } catch {
      // ignore storage failure
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const translateCategory = (cat: string) => {
    const entry = CATEGORY_LABELS[cat];
    return entry ? entry[lang] : cat;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        translateCategory
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
