import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Megaphone,
  Mountain,
  Phone,
  Send,
  ShoppingBag,
  Star,
  Utensils,
  Volume2,
  Wrench
} from 'lucide-react';
import { AppLanguage, useLanguage } from '../context/LanguageContext';
import {
  BUS_ROUTES,
  CLASSIFIED_ITEMS,
  DINING_PLACES,
  DirectionId,
  EDUCATION_ITEMS,
  EIGHT_DIRECTIONS,
  EVENT_ITEMS,
  RESIDENT_INFO,
  SERVICE_ITEMS,
  TOURISM_ITEMS
} from '../data/parkentHubData';
import { MapModeTab } from './ParkentMapSection';

interface DirectionWorkspaceProps {
  directionId: DirectionId;
  onSelectDirection: (id: DirectionId) => void;
  onBackAll: () => void;
  onOpenStore: () => void;
  onJumpToMap: (tab: MapModeTab) => void;
  onJumpToNews: () => void;
  onSpeak: (text: string) => void;
}

export function getDirectionIcon(id: DirectionId) {
  switch (id) {
    case 'tourism':
      return Mountain;
    case 'services':
      return Wrench;
    case 'transport':
      return Bus;
    case 'residents':
      return Building2;
    case 'dining':
      return Utensils;
    case 'education':
      return BookOpen;
    case 'events':
      return Calendar;
    case 'classifieds':
      return Megaphone;
  }
}

const DISTANCE_POINTS: Array<{
  id: string;
  label: string;
  fromCenterKm: number;
  minutes: number;
}> = [
  { id: 'center', label: 'Parkent markazi', fromCenterKm: 0, minutes: 0 },
  { id: 'kumushkon', label: 'Kumushkon', fromCenterKm: 13, minutes: 20 },
  { id: 'soqoq', label: "So'qoq", fromCenterKm: 16, minutes: 25 },
  { id: 'quyosh', label: 'Quyosh instituti', fromCenterKm: 9, minutes: 15 },
  { id: 'zarkent', label: 'Zarkent', fromCenterKm: 11, minutes: 18 },
  { id: 'toshkent', label: "Toshkent (Qo'yliq)", fromCenterKm: 44, minutes: 50 }
];

const COPY: Record<
  AppLanguage,
  {
    listenSection: string;
    allFilter: string;
    openOnMap: string;
    callNow: string;
    bookNow: string;
    bookingTitle: string;
    nameLabel: string;
    phoneLabel: string;
    dateLabel: string;
    guestsLabel: string;
    placeLabel: string;
    confirmBooking: string;
    bookingSaved: string;
    busTitle: string;
    distanceTitle: string;
    fromLabel: string;
    toLabel: string;
    approxDist: string;
    openTaxiMap: string;
    openRoadMap: string;
    mahallasTitle: string;
    utilitiesTitle: string;
    govLinksTitle: string;
    localNewsBtn: string;
    appealTitle: string;
    topicLabel: string;
    messageLabel: string;
    submitAppeal: string;
    appealSent: string;
    menuTitle: string;
    tableBookTitle: string;
    deliveryYes: string;
    ratingLabel: string;
    enrollBtn: string;
    enrolledOk: string;
    rsvpBtn: string;
    rsvpDone: string;
    openWebStoreBtn: string;
    postAdTitle: string;
    adTitleLabel: string;
    adPriceLabel: string;
    adPlaceLabel: string;
    adKindLabel: string;
    adSubmitBtn: string;
  }
> = {
  uz: {
    listenSection: "Bo'limni ovozda eshitish",
    allFilter: 'Barchasi',
    openOnMap: "Xaritada ko'rish",
    callNow: "Qo'ng'iroq qilish",
    bookNow: 'Onlayn bron qilish',
    bookingTitle: 'Tezkor onlayn bron qilish',
    nameLabel: 'Ismingiz',
    phoneLabel: 'Telefon raqamingiz',
    dateLabel: 'Sana',
    guestsLabel: 'Kishilar soni',
    placeLabel: "Yo'nalish yoki maskan",
    confirmBooking: 'Bronni tasdiqlash',
    bookingSaved: 'Bron so‘rovingiz qabul qilindi! Operator tez orada bog‘lanadi.',
    busTitle: "Avtobus yo'nalishlari va jadval",
    distanceTitle: "Manzilgacha masofa va yo'l hisobi",
    fromLabel: 'Qayerdan',
    toLabel: 'Qayerga',
    approxDist: 'Taxminiy masofa va vaqt',
    openTaxiMap: 'Yaqin taksilarni xaritada ochish',
    openRoadMap: "Yo'l xaritasini ochish",
    mahallasTitle: 'Parkent tumani mahallalari',
    utilitiesTitle: 'Kommunal va shoshilinch xizmatlar',
    govLinksTitle: 'Davlat xizmatlariga rasmiy havolalar',
    localNewsBtn: "Mahalliy yangiliklarni o'qish",
    appealTitle: 'Murojaat va taklif yuborish',
    topicLabel: "Mahalla va yo'nalish",
    messageLabel: 'Murojaat yoki taklif matni',
    submitAppeal: 'Murojaatni yuborish',
    appealSent: 'Murojaatingiz ro‘yxatga olindi',
    menuTitle: 'Menyu va narxlar',
    tableBookTitle: 'Stol band qilish',
    deliveryYes: 'Yetkazib berish mavjud',
    ratingLabel: 'Foydalanuvchi bahosi',
    enrollBtn: "Ma'lumot / yozilish",
    enrolledOk: "Yozilish bo'yicha ariza belgilandi",
    rsvpBtn: 'Boraman · Eslatish',
    rsvpDone: 'Sizning rejangizga qo‘shildi',
    openWebStoreBtn: "Parkent Veb-do'konini ochish (Mahalliy mahsulotlar)",
    postAdTitle: "Bepul e'lon joylash",
    adTitleLabel: "E'lon sarlavhasi",
    adPriceLabel: 'Narxi yoki oyligi',
    adPlaceLabel: 'Hudud (masalan: Parkent)',
    adKindLabel: "E'lon turi",
    adSubmitBtn: "E'lonni joylash"
  },
  ru: {
    listenSection: 'Озвучить раздел',
    allFilter: 'Все',
    openOnMap: 'Показать на карте',
    callNow: 'Позвонить',
    bookNow: 'Забронировать онлайн',
    bookingTitle: 'Быстрое онлайн-бронирование',
    nameLabel: 'Ваше имя',
    phoneLabel: 'Номер телефона',
    dateLabel: 'Дата',
    guestsLabel: 'Количество гостей',
    placeLabel: 'Место или маршрут',
    confirmBooking: 'Подтвердить бронь',
    bookingSaved: 'Заявка на бронь принята! Оператор свяжется с вами в ближайшее время.',
    busTitle: 'Автобусные маршруты и расписание',
    distanceTitle: 'Расстояние до пункта назначения',
    fromLabel: 'Откуда',
    toLabel: 'Куда',
    approxDist: 'Примерное расстояние и время',
    openTaxiMap: 'Открыть такси на карте',
    openRoadMap: 'Открыть дорожную карту',
    mahallasTitle: 'Махалли Паркентского района',
    utilitiesTitle: 'Коммунальные и экстренные службы',
    govLinksTitle: 'Официальные ссылки госуслуг',
    localNewsBtn: 'Читать местные новости',
    appealTitle: 'Отправить обращение или предложение',
    topicLabel: 'Махалля',
    messageLabel: 'Текст обращения или предложения',
    submitAppeal: 'Отправить обращение',
    appealSent: 'Ваше обращение зарегистрировано',
    menuTitle: 'Меню и цены',
    tableBookTitle: 'Бронирование столика',
    deliveryYes: 'Есть доставка',
    ratingLabel: 'Оценка гостей',
    enrollBtn: 'Записаться / детали',
    enrolledOk: 'Заявка на запись отмечена',
    rsvpBtn: 'Пойду · Напомнить',
    rsvpDone: 'Добавлено в ваши планы',
    openWebStoreBtn: 'Открыть веб-магазин Паркента',
    postAdTitle: 'Подать бесплатное объявление',
    adTitleLabel: 'Заголовок объявления',
    adPriceLabel: 'Цена или зарплата',
    adPlaceLabel: 'Район (например: Паркент)',
    adKindLabel: 'Категория',
    adSubmitBtn: 'Опубликовать'
  },
  en: {
    listenSection: 'Read section aloud',
    allFilter: 'All',
    openOnMap: 'View on Map',
    callNow: 'Call Now',
    bookNow: 'Book Online',
    bookingTitle: 'Quick Online Booking',
    nameLabel: 'Your Name',
    phoneLabel: 'Phone Number',
    dateLabel: 'Date',
    guestsLabel: 'Guests',
    placeLabel: 'Destination or Resort',
    confirmBooking: 'Confirm Booking',
    bookingSaved: 'Booking request received! Our local coordinator will contact you shortly.',
    busTitle: 'Bus Routes & Timetable',
    distanceTitle: 'Distance & Travel Time',
    fromLabel: 'From',
    toLabel: 'To',
    approxDist: 'Estimated distance & duration',
    openTaxiMap: 'Find Nearby Taxis on Map',
    openRoadMap: 'Open Road Map',
    mahallasTitle: 'Parkent District Mahallas',
    utilitiesTitle: 'Utilities & Emergency Contacts',
    govLinksTitle: 'Official Government Portals',
    localNewsBtn: 'Read Local News',
    appealTitle: 'Submit an Appeal or Suggestion',
    topicLabel: 'Mahalla',
    messageLabel: 'Your appeal or suggestion',
    submitAppeal: 'Submit Appeal',
    appealSent: 'Your appeal has been logged',
    menuTitle: 'Menu & Prices',
    tableBookTitle: 'Reserve a Table',
    deliveryYes: 'Delivery available',
    ratingLabel: 'User rating',
    enrollBtn: 'Details / Enroll',
    enrolledOk: 'Interest noted for enrollment',
    rsvpBtn: 'Going · Remind me',
    rsvpDone: 'Added to your weekend plan',
    openWebStoreBtn: 'Open Parkent Web Store (Local & Farmer Goods)',
    postAdTitle: 'Post a Free Listing',
    adTitleLabel: 'Listing Title',
    adPriceLabel: 'Price or Salary',
    adPlaceLabel: 'Location',
    adKindLabel: 'Listing Type',
    adSubmitBtn: 'Publish Listing'
  }
};

export function DirectionWorkspace({
  directionId,
  onSelectDirection,
  onBackAll,
  onOpenStore,
  onJumpToMap,
  onJumpToNews,
  onSpeak
}: DirectionWorkspaceProps) {
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const activeDir = useMemo(
    () => EIGHT_DIRECTIONS.find((d) => d.id === directionId) ?? EIGHT_DIRECTIONS[0],
    [directionId]
  );

  // Tourism state
  const [tourFilter, setTourFilter] = useState<'all' | 'sight' | 'route' | 'activity' | 'resort'>('all');
  const [tourPlace, setTourPlace] = useState(TOURISM_ITEMS[0].name.uz);
  const [tourName, setTourName] = useState('');
  const [tourPhone, setTourPhone] = useState('');
  const [tourDate, setTourDate] = useState('');
  const [tourGuests, setTourGuests] = useState('2');
  const [tourBookings, setTourBookings] = useState<
    Array<{ id: string; place: string; name: string; date: string; guests: string }>
  >([]);

  // Services state
  const [serviceFilter, setServiceFilter] = useState('all');

  // Transport distance estimator state
  const [fromPointId, setFromPointId] = useState('center');
  const [toPointId, setToPointId] = useState('kumushkon');

  // Residents appeal form state
  const [appealMahalla, setAppealMahalla] = useState(RESIDENT_INFO.mahallas[0]);
  const [appealName, setAppealName] = useState('');
  const [appealPhone, setAppealPhone] = useState('');
  const [appealMsg, setAppealMsg] = useState('');
  const [submittedAppeals, setSubmittedAppeals] = useState<
    Array<{ code: string; mahalla: string; msg: string }>
  >([]);

  // Dining reservation state
  const [tablePlace, setTablePlace] = useState(DINING_PLACES[0].name);
  const [tableName, setTableName] = useState('');
  const [tablePhone, setTablePhone] = useState('');
  const [tableTime, setTableTime] = useState('18:30');
  const [tableGuests, setTableGuests] = useState('4');
  const [tableReservations, setTableReservations] = useState<
    Array<{ id: string; place: string; time: string; guests: string }>
  >([]);

  // Education state
  const [eduFilter, setEduFilter] = useState('all');
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  // Events state
  const [eventFilter, setEventFilter] = useState('all');
  const [rsvpIds, setRsvpIds] = useState<string[]>([]);

  // Classifieds state
  const [classifiedFilter, setClassifiedFilter] = useState('all');
  const [listings, setListings] = useState(CLASSIFIED_ITEMS);
  const [adKind, setAdKind] = useState("Ish o'rinlari");
  const [adTitle, setAdTitle] = useState('');
  const [adPrice, setAdPrice] = useState('');
  const [adPlace, setAdPlace] = useState('Parkent markazi');
  const [adContact, setAdContact] = useState('');

  const handleTourSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tourName.trim() || !tourPhone.trim()) return;
    setTourBookings((prev) => [
      {
        id: `BR-${Date.now().toString().slice(-4)}`,
        place: tourPlace,
        name: tourName.trim(),
        date: tourDate || 'Yaqin dam olish kuni',
        guests: tourGuests
      },
      ...prev
    ]);
    setTourName('');
    setTourPhone('');
  };

  const handleAppealSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!appealMsg.trim()) return;
    setSubmittedAppeals((prev) => [
      {
        code: `PRK-${Date.now().toString().slice(-5)}`,
        mahalla: appealMahalla,
        msg: appealMsg.trim()
      },
      ...prev
    ]);
    setAppealName('');
    setAppealPhone('');
    setAppealMsg('');
  };

  const handleTableSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tableName.trim() || !tablePhone.trim()) return;
    setTableReservations((prev) => [
      {
        id: `TB-${Date.now().toString().slice(-4)}`,
        place: tablePlace,
        time: tableTime,
        guests: tableGuests
      },
      ...prev
    ]);
    setTableName('');
    setTablePhone('');
  };

  const handleAdSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!adTitle.trim() || !adContact.trim()) return;
    setListings((prev) => [
      {
        id: `cls-${Date.now()}`,
        kind: adKind,
        title: adTitle.trim(),
        priceOrSalary: adPrice.trim() || 'Kelishiladi',
        location: adPlace.trim() || 'Parkent',
        contact: adContact.trim()
      },
      ...prev
    ]);
    setAdTitle('');
    setAdPrice('');
    setAdContact('');
  };

  const distanceCalc = useMemo(() => {
    const fromPt = DISTANCE_POINTS.find((p) => p.id === fromPointId) ?? DISTANCE_POINTS[0];
    const toPt = DISTANCE_POINTS.find((p) => p.id === toPointId) ?? DISTANCE_POINTS[1];
    if (fromPt.id === toPt.id) {
      return { km: 1, mins: 3 };
    }
    const km = Math.max(2, Math.abs(fromPt.fromCenterKm - toPt.fromCenterKm) || fromPt.fromCenterKm + toPt.fromCenterKm);
    const mins = Math.max(5, Math.abs(fromPt.minutes - toPt.minutes) || fromPt.minutes + toPt.minutes);
    return { km, mins };
  }, [fromPointId, toPointId]);

  const Icon = getDirectionIcon(activeDir.id);

  return (
    <section className="py-8 lg:py-12 bg-[#F6FAF6] border-b border-emerald-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Action Strip: Big Back Button + Voice Readout */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackAll}
            className="inline-flex items-center gap-2.5 px-5 py-3.5 bg-white hover:bg-emerald-50 text-emerald-900 border-2 border-emerald-700 font-semibold rounded-xl transition-colors text-base shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            {t.hub.backAll}
          </button>

          <button
            type="button"
            onClick={() =>
              onSpeak(
                `${activeDir.title[lang]}. ${activeDir.shortDesc[lang]}`
              )
            }
            className="inline-flex items-center gap-2.5 px-5 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl transition-colors text-base shadow-sm"
          >
            <Volume2 className="w-5 h-5" />
            {c.listenSection}
          </button>
        </div>

        {/* 8-Direction Quick Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {EIGHT_DIRECTIONS.map((dir) => {
            const DirIcon = getDirectionIcon(dir.id);
            const active = dir.id === directionId;
            return (
              <button
                key={dir.id}
                type="button"
                onClick={() => onSelectDirection(dir.id)}
                className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border-2 text-center transition-colors ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-800 border-emerald-100 hover:border-emerald-600'
                }`}
              >
                <DirIcon className={`w-5 h-5 ${active ? 'text-amber-300' : 'text-emerald-700'}`} />
                <span className="text-xs sm:text-sm font-semibold leading-tight">
                  {dir.title[lang]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Direction Hero Banner */}
        <div className="bg-emerald-800 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-emerald-900 shadow-sm">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-amber-300 text-sm font-bold">
              <Icon className="w-5 h-5" />
              <span>
                {activeDir.num} · {activeDir.title[lang]}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {activeDir.title[lang]}
            </h2>
            <p className="text-emerald-50 text-base sm:text-lg leading-relaxed">
              {activeDir.shortDesc[lang]}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {activeDir.highlights[lang].map((hl) => (
              <span
                key={hl}
                className="px-3.5 py-2 bg-emerald-900/70 border border-emerald-600 rounded-lg text-sm font-medium text-emerald-50"
              >
                {hl}
              </span>
            ))}
          </div>
        </div>

        {/* 1. TURIZM */}
        {directionId === 'tourism' && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-2.5">
              {(
                [
                  ['all', c.allFilter],
                  ['sight', 'Diqqatga sazovor joylar'],
                  ['resort', 'Dam olish maskanlari'],
                  ['route', 'Tayyor marshrutlar'],
                  ['activity', 'Ot va tog‘ sayohati']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTourFilter(key)}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border transition-colors ${
                    tourFilter === key
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-800 border-emerald-200 hover:border-emerald-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TOURISM_ITEMS.filter((item) => tourFilter === 'all' || item.type === tourFilter).map(
                (item) => (
                  <div
                    key={item.id}
                    className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-emerald-700">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          {item.location}
                        </span>
                        <span className="text-amber-900 bg-amber-100 px-3 py-1 rounded-lg">
                          {item.priceText}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{item.name[lang]}</h3>
                      <p className="text-slate-600 leading-relaxed">{item.desc[lang]}</p>
                      <p className="text-sm font-medium text-slate-500">
                        Davomiyligi: {item.duration}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setTourPlace(item.name[lang]);
                          document.getElementById('tourism-booking-form')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex-1 px-4 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm transition-colors"
                      >
                        {c.bookNow}
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToMap('hotels')}
                        className="px-4 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <Compass className="w-4 h-4" />
                        {c.openOnMap}
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Online Tourism Booking Form */}
            <form
              id="tourism-booking-form"
              onSubmit={handleTourSubmit}
              className="bg-white border-2 border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <h3 className="text-xl font-bold text-slate-900">{c.bookingTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.placeLabel}
                  </label>
                  <select
                    value={tourPlace}
                    onChange={(e) => setTourPlace(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  >
                    {TOURISM_ITEMS.map((item) => (
                      <option key={item.id} value={item.name[lang]}>
                        {item.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={tourName}
                    onChange={(e) => setTourName(e.target.value)}
                    placeholder="Ali Valiyev"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={tourPhone}
                    onChange={(e) => setTourPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.guestsLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={tourGuests}
                    onChange={(e) => setTourGuests(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full px-6 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-colors"
                  >
                    {c.confirmBooking}
                  </button>
                </div>
              </div>

              {tourBookings.length > 0 && (
                <div className="pt-4 border-t border-emerald-100 space-y-2">
                  <p className="font-semibold text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    {c.bookingSaved}
                  </p>
                  {tourBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-950 flex flex-wrap justify-between gap-2"
                    >
                      <span className="font-semibold">
                        {b.id} · {b.place}
                      </span>
                      <span>
                        {b.name} · {b.date} · {b.guests} kishi
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* 2. XIZMATLAR */}
        {directionId === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setServiceFilter('all')}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                  serviceFilter === 'all'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-800 border-emerald-200'
                }`}
              >
                {c.allFilter}
              </button>
              {Array.from(new Set(SERVICE_ITEMS.map((s) => s.category))).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setServiceFilter(cat)}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                    serviceFilter === cat
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-800 border-emerald-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICE_ITEMS.filter(
                (s) => serviceFilter === 'all' || s.category === serviceFilter
              ).map((srv) => (
                <div
                  key={srv.id}
                  className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                      {srv.category}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{srv.name}</h3>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                      {srv.address}
                    </p>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                      {srv.hours}
                    </p>
                  </div>
                  <div className="flex gap-2.5 pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${srv.phone.replace(/\s+/g, '')}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      {c.callNow}
                    </a>
                    <button
                      type="button"
                      onClick={() => onJumpToMap('shops')}
                      className="px-4 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm"
                    >
                      {c.openOnMap}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. TRANSPORT */}
        {directionId === 'transport' && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onJumpToMap('taxis')}
                className="inline-flex items-center gap-2.5 px-6 py-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-base shadow-sm"
              >
                <Car className="w-5 h-5 text-amber-300" />
                {c.openTaxiMap}
              </button>
              <button
                type="button"
                onClick={() => onJumpToMap('explore')}
                className="inline-flex items-center gap-2.5 px-6 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-base shadow-sm"
              >
                <Compass className="w-5 h-5" />
                {c.openRoadMap}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bus Schedule */}
              <div className="lg:col-span-7 bg-white border-2 border-emerald-100 rounded-2xl p-6 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">{c.busTitle}</h3>
                <div className="space-y-3">
                  {BUS_ROUTES.map((bus) => (
                    <div
                      key={bus.id}
                      className="p-4 rounded-xl bg-[#F6FAF6] border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{bus.route}</p>
                        <p className="text-sm text-slate-600 mt-0.5">
                          {bus.interval} · {bus.firstLast} · {bus.duration}
                        </p>
                      </div>
                      <span className="px-3.5 py-2 bg-amber-100 text-amber-950 font-bold rounded-xl text-sm whitespace-nowrap self-start sm:self-center">
                        {bus.fare}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Distance & Time Estimator */}
              <div className="lg:col-span-5 bg-white border-2 border-emerald-200 rounded-2xl p-6 space-y-5">
                <h3 className="text-xl font-bold text-slate-900">{c.distanceTitle}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      {c.fromLabel}
                    </label>
                    <select
                      value={fromPointId}
                      onChange={(e) => setFromPointId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium"
                    >
                      {DISTANCE_POINTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      {c.toLabel}
                    </label>
                    <select
                      value={toPointId}
                      onChange={(e) => setToPointId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium"
                    >
                      {DISTANCE_POINTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-5 rounded-xl bg-emerald-800 text-white space-y-1.5">
                    <p className="text-sm text-emerald-100">{c.approxDist}</p>
                    <p className="text-2xl font-bold text-amber-300 tabular-nums">
                      ~{distanceCalc.km} km · {distanceCalc.mins} daqiqa
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. AHOLI UCHUN */}
        {directionId === 'residents' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Utilities & Emergency */}
              <div className="bg-white border-2 border-emerald-100 rounded-2xl p-6 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">{c.utilitiesTitle}</h3>
                <div className="space-y-3">
                  {RESIDENT_INFO.utilities.map((u) => (
                    <div
                      key={u.name}
                      className="p-4 rounded-xl bg-[#F6FAF6] border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-600">{u.hours}</p>
                      </div>
                      <a
                        href={`tel:${u.phone.split('/')[0].trim().replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 text-white font-semibold rounded-lg text-sm self-start sm:self-center"
                      >
                        <Phone className="w-4 h-4" />
                        {u.phone}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mahallas & Official Gov Portals */}
              <div className="space-y-6">
                <div className="bg-white border-2 border-emerald-100 rounded-2xl p-6 space-y-3">
                  <h3 className="text-xl font-bold text-slate-900">{c.mahallasTitle}</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {RESIDENT_INFO.mahallas.map((m) => (
                      <div
                        key={m}
                        className="px-3.5 py-2.5 rounded-xl bg-[#F6FAF6] border border-emerald-200 text-sm font-semibold text-emerald-950"
                      >
                        {m}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border-2 border-emerald-100 rounded-2xl p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-slate-900">{c.govLinksTitle}</h3>
                    <button
                      type="button"
                      onClick={onJumpToNews}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm inline-flex items-center gap-1.5"
                    >
                      {c.localNewsBtn}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {RESIDENT_INFO.officialLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-emerald-700 hover:bg-emerald-50 text-sm font-semibold text-slate-800 transition-colors"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="w-4 h-4 text-emerald-700 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Appeal / Suggestion Form */}
            <form
              onSubmit={handleAppealSubmit}
              className="bg-white border-2 border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <h3 className="text-xl font-bold text-slate-900">{c.appealTitle}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.topicLabel}
                  </label>
                  <select
                    value={appealMahalla}
                    onChange={(e) => setAppealMahalla(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  >
                    {RESIDENT_INFO.mahallas.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={appealName}
                    onChange={(e) => setAppealName(e.target.value)}
                    placeholder="Ismingiz"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {c.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={appealPhone}
                    onChange={(e) => setAppealPhone(e.target.value)}
                    placeholder="+998 90 ..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  {c.messageLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={appealMsg}
                  onChange={(e) => setAppealMsg(e.target.value)}
                  placeholder="Masalan: ko'cha chirog'i, suv ta'minoti yoki obodonlashtirish taklifi..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
              >
                <Send className="w-4 h-4" />
                {c.submitAppeal}
              </button>

              {submittedAppeals.length > 0 && (
                <div className="pt-4 border-t border-emerald-100 space-y-2">
                  {submittedAppeals.map((a) => (
                    <div
                      key={a.code}
                      className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-950"
                    >
                      <span className="font-bold">
                        {c.appealSent}: {a.code} ({a.mahalla})
                      </span>{' '}
                      — {a.msg}
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* 5. OVQATLANISH */}
        {directionId === 'dining' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {DINING_PLACES.map((place) => (
                <div
                  key={place.id}
                  className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-lg">
                        <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                        {place.rating} ({place.reviews})
                      </span>
                      {place.delivery && (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                          {c.deliveryYes}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{place.name}</h3>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                      {place.area}
                    </p>
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-bold uppercase text-slate-500">{c.menuTitle}</p>
                      {place.menu.map((m) => (
                        <div key={m.item} className="flex justify-between text-sm gap-2">
                          <span className="text-slate-700">{m.item}</span>
                          <span className="font-bold text-emerald-800 whitespace-nowrap">
                            {m.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTablePlace(place.name);
                        document.getElementById('dining-table-form')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex-1 px-4 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm"
                    >
                      {c.tableBookTitle}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenStore}
                      className="px-4 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm"
                    >
                      {t.nav.store}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              id="dining-table-form"
              onSubmit={handleTableSubmit}
              className="bg-white border-2 border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <h3 className="text-xl font-bold text-slate-900">{c.tableBookTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <select
                  value={tablePlace}
                  onChange={(e) => setTablePlace(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  {DINING_PLACES.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder={c.nameLabel}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="tel"
                  required
                  value={tablePhone}
                  onChange={(e) => setTablePhone(e.target.value)}
                  placeholder={c.phoneLabel}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={tableTime}
                    onChange={(e) => setTableTime(e.target.value)}
                    className="w-1/2 px-3 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={tableGuests}
                    onChange={(e) => setTableGuests(e.target.value)}
                    className="w-1/2 px-3 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                >
                  {c.confirmBooking}
                </button>
              </div>
              {tableReservations.length > 0 && (
                <div className="pt-3 space-y-2">
                  {tableReservations.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-950 font-semibold"
                    >
                      {r.id} · {r.place} · {r.time} · {r.guests} kishi
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* 6. TA'LIM */}
        {directionId === 'education' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setEduFilter('all')}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                  eduFilter === 'all'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-800 border-emerald-200'
                }`}
              >
                {c.allFilter}
              </button>
              {Array.from(new Set(EDUCATION_ITEMS.map((e) => e.category))).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEduFilter(cat)}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                    eduFilter === cat
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-800 border-emerald-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {EDUCATION_ITEMS.filter(
                (edu) => eduFilter === 'all' || edu.category === eduFilter
              ).map((edu) => {
                const enrolled = enrolledIds.includes(edu.id);
                return (
                  <div
                    key={edu.id}
                    className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase text-emerald-700">
                        {edu.category}
                      </p>
                      <h3 className="text-xl font-bold text-slate-900">{edu.title}</h3>
                      <p className="text-slate-600 leading-relaxed">{edu.details}</p>
                      <p className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-700" />
                        {edu.schedule}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEnrolledIds((prev) =>
                          prev.includes(edu.id) ? prev : [...prev, edu.id]
                        )
                      }
                      className={`px-5 py-3 rounded-xl font-bold text-sm transition-colors ${
                        enrolled
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      {enrolled ? c.enrolledOk : c.enrollBtn}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. TADBIRLAR */}
        {directionId === 'events' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setEventFilter('all')}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                  eventFilter === 'all'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-800 border-emerald-200'
                }`}
              >
                {c.allFilter}
              </button>
              {Array.from(new Set(EVENT_ITEMS.map((e) => e.category))).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEventFilter(cat)}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                    eventFilter === cat
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-800 border-emerald-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {EVENT_ITEMS.filter(
                (evt) => eventFilter === 'all' || evt.category === eventFilter
              ).map((evt) => {
                const saved = rsvpIds.includes(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-emerald-700 uppercase">{evt.category}</span>
                        <span className="px-3 py-1 bg-amber-100 text-amber-950 rounded-lg">
                          {evt.date}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{evt.title}</h3>
                      <p className="text-slate-600">{evt.desc}</p>
                      <p className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-700" />
                        {evt.place}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRsvpIds((prev) =>
                          prev.includes(evt.id)
                            ? prev.filter((id) => id !== evt.id)
                            : [...prev, evt.id]
                        )
                      }
                      className={`px-5 py-3 rounded-xl font-bold text-sm transition-colors ${
                        saved
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      {saved ? c.rsvpDone : c.rsvpBtn}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. E'LONLAR VA SAVDO */}
        {directionId === 'classifieds' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white border-2 border-emerald-200 rounded-2xl p-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setClassifiedFilter('all')}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                    classifiedFilter === 'all'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-800 border-emerald-200'
                  }`}
                >
                  {c.allFilter}
                </button>
                {Array.from(new Set(listings.map((l) => l.kind))).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setClassifiedFilter(k)}
                    className={`px-4 py-2.5 rounded-xl font-semibold text-sm border ${
                      classifiedFilter === k
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-emerald-200'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenStore}
                className="inline-flex items-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                {c.openWebStoreBtn}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {listings
                .filter((l) => classifiedFilter === 'all' || l.kind === classifiedFilter)
                .map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border-2 border-emerald-100 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 uppercase">
                          <Briefcase className="w-4 h-4" />
                          {item.kind}
                        </span>
                        <span className="px-3 py-1 bg-amber-100 text-amber-950 rounded-lg">
                          {item.priceOrSalary}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-700" />
                        {item.location}
                      </p>
                    </div>
                    <a
                      href={`tel:${item.contact.replace(/\s+/g, '')}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      {item.contact}
                    </a>
                  </div>
                ))}
            </div>

            {/* Post Free Listing Form */}
            <form
              onSubmit={handleAdSubmit}
              className="bg-white border-2 border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <h3 className="text-xl font-bold text-slate-900">{c.postAdTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <select
                  value={adKind}
                  onChange={(e) => setAdKind(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="Ish o'rinlari">Ish o'rinlari</option>
                  <option value="Uy-joy ijarasi">Uy-joy ijarasi</option>
                  <option value="Fermerlar mahsulotlari">Fermerlar mahsulotlari</option>
                  <option value="Sotuv va xarid">Sotuv va xarid</option>
                </select>
                <input
                  type="text"
                  required
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  placeholder={c.adTitleLabel}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="text"
                  value={adPrice}
                  onChange={(e) => setAdPrice(e.target.value)}
                  placeholder={c.adPriceLabel}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="text"
                  value={adPlace}
                  onChange={(e) => setAdPlace(e.target.value)}
                  placeholder={c.adPlaceLabel}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="tel"
                  required
                  value={adContact}
                  onChange={(e) => setAdContact(e.target.value)}
                  placeholder="+998 90 ..."
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
              >
                {c.adSubmitBtn}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
