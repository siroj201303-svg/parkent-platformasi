import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Car,
  CheckCircle2,
  ClipboardList,
  ImagePlus,
  Loader2,
  LogOut,
  Newspaper,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  X
} from 'lucide-react';
import {
  OrderRecord,
  SUPER_ADMIN_EMAIL,
  TaxiBookingRecord,
  useParkentFirebase
} from '../context/ParkentFirebaseContext';
import {
  DEFAULT_STORE_CATEGORIES,
  IllustrationKey,
  NewsArticle,
  TaxiUnit
} from '../data/parkentData';
import { compressImageFile } from '../utils/compressImage';
import { formatUzs } from './StoreSection';

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'products' | 'news' | 'taxis' | 'orders';
}

const ORDER_STATUS_LABELS: Record<OrderRecord['status'], string> = {
  new: 'Yangi',
  preparing: 'Tayyorlanmoqda',
  delivering: 'Yo\'lda',
  completed: 'Yetkazildi',
  cancelled: 'Bekor qilindi'
};

const RIDE_STATUS_LABELS: Record<TaxiBookingRecord['status'], string> = {
  requested: 'So\'rov yuborildi',
  en_route: 'Haydovchi yo\'lda',
  completed: 'Yakunlandi',
  cancelled: 'Bekor qilindi'
};

export function AdminDrawer({
  isOpen,
  onClose,
  initialTab = 'products'
}: AdminDrawerProps) {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    news,
    taxis,
    orders,
    taxiBookings,
    addProduct,
    updateProduct,
    deleteProduct,
    clearAllProducts,
    addNews,
    deleteNews,
    addTaxi,
    updateTaxiAvailability,
    deleteTaxi,
    updateOrderStatus,
    updateTaxiBookingStatus
  } = useParkentFirebase();

  const [tab, setTab] = useState<'products' | 'news' | 'taxis' | 'orders'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);
  const [authBusy, setAuthBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Product Form State
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<string>('Oziq-ovqat mahsulotlari');
  const [customCategory, setCustomCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('1 dona');
  const [prodSeller, setProdSeller] = useState('Parkent Savdo');
  const [prodTag, setProdTag] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodImageBusy, setProdImageBusy] = useState(false);
  const [prodIcon, setProdIcon] = useState<IllustrationKey>('generic');
  const [submitting, setSubmitting] = useState(false);

  // Add News Form State
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsArticle['category']>('Jamiyat');
  const [newsAuthor, setNewsAuthor] = useState('Parkent Tahririyati');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImage, setNewsImage] = useState('');
  const [newsImageBusy, setNewsImageBusy] = useState(false);

  // Add Taxi Form State
  const [driverName, setDriverName] = useState('');
  const [carModel, setCarModel] = useState('');
  const [plateNumber, setPlateNumber] = useState('10 ');
  const [tariff, setTariff] = useState<TaxiUnit['tariff']>('Ekonom');
  const [baseFare, setBaseFare] = useState('6000');
  const [perKmRate, setPerKmRate] = useState('2500');

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    setTimeout(() => setFeedback((c) => (c === msg ? null : c)), 3000);
  };

  const handleLogin = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMsg('Google orqali kirish bekor qilindi yoki xatolik yuz berdi.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleImageFileSelect = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'product' | 'news'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    if (target === 'product') setProdImageBusy(true);
    else setNewsImageBusy(true);

    try {
      const compressed = await compressImageFile(file);
      if (target === 'product') setProdImage(compressed);
      else setNewsImage(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Rasmni yuklashda xatolik yuz berdi.'
      );
    } finally {
      if (target === 'product') setProdImageBusy(false);
      else setNewsImageBusy(false);
    }
  };

  const handleAddProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const finalCategory =
      prodCategory === '__custom__' ? customCategory.trim() : prodCategory;

    if (prodName.trim().length < 2) {
      setErrorMsg('Mahsulot nomi kamida 2 ta belgidan iborat bo\'lishi kerak.');
      return;
    }
    if (finalCategory.length < 2) {
      setErrorMsg('Toifa nomini kiriting.');
      return;
    }
    const priceNum = Number(prodPrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setErrorMsg('To\'g\'ri narx kiriting.');
      return;
    }
    if (prodDesc.trim().length < 4) {
      setErrorMsg('Mahsulot tavsifi kamida 4 ta belgidan iborat bo\'lishi kerak.');
      return;
    }

    setSubmitting(true);
    try {
      await addProduct({
        name: prodName.trim(),
        category: finalCategory,
        price: priceNum,
        unit: prodUnit.trim() || '1 dona',
        seller: prodSeller.trim() || 'Parkent Savdo',
        tag: prodTag.trim() || undefined,
        description: prodDesc.trim(),
        image: prodImage.trim() || undefined,
        imageAlt: prodName.trim(),
        illustrationKey: prodIcon,
        inStock: true
      });
      setProdName('');
      setProdPrice('');
      setProdTag('');
      setProdDesc('');
      setProdImage('');
      setCustomCategory('');
      showToast('Yangi mahsulot veb-do\'konga qo\'shildi!');
    } catch {
      setErrorMsg('Mahsulotni saqlashda xatolik yuz berdi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNewsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newsTitle.trim().length < 4 || newsSummary.trim().length < 10 || newsContent.trim().length < 10) {
      setErrorMsg('Sarlavha, qisqacha mazmun va maqola matnini to\'liq kiriting.');
      return;
    }

    setSubmitting(true);
    try {
      const today = new Date().toLocaleDateString('uz-UZ', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const paragraphs = newsContent
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);

      await addNews({
        title: newsTitle.trim(),
        category: newsCategory,
        date: today,
        readTime: `${Math.max(2, Math.ceil(paragraphs.join(' ').split(' ').length / 120))} daqiqa`,
        author: newsAuthor.trim() || 'Parkent Tahririyati',
        summary: newsSummary.trim(),
        content: paragraphs.length > 0 ? paragraphs : [newsSummary.trim()],
        image: newsImage.trim() || undefined,
        imageAlt: newsTitle.trim()
      });
      setNewsTitle('');
      setNewsSummary('');
      setNewsContent('');
      setNewsImage('');
      showToast('Yangilik Parkent News bo\'limiga joylandi!');
    } catch {
      setErrorMsg('Yangilikni saqlashda xatolik yuz berdi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTaxiSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (driverName.trim().length < 2 || carModel.trim().length < 2 || plateNumber.trim().length < 4) {
      setErrorMsg('Haydovchi ismi, mashina rusumi va davlat raqamini kiriting.');
      return;
    }

    setSubmitting(true);
    try {
      const jitterLat = (Math.random() - 0.5) * 0.012;
      const jitterLng = (Math.random() - 0.5) * 0.012;
      await addTaxi({
        driverName: driverName.trim(),
        carModel: carModel.trim(),
        plateNumber: plateNumber.trim().toUpperCase(),
        tariff,
        baseFare: Math.max(0, Number(baseFare) || 6000),
        perKmRate: Math.max(0, Number(perKmRate) || 2500),
        position: {
          lat: Number((41.2944 + jitterLat).toFixed(5)),
          lng: Number((69.6764 + jitterLng).toFixed(5))
        },
        rating: 5.0,
        isAvailable: true
      });
      setDriverName('');
      setCarModel('');
      setPlateNumber('10 ');
      showToast('Yangi taksi Parkent xaritasiga qo\'shildi!');
    } catch {
      setErrorMsg('Taksini qo\'shishda xatolik yuz berdi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Platforma boshqaruvi"
      onClick={onClose}
    >
      <aside
        className="bg-white w-full max-w-2xl h-full flex flex-col border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900 truncate">
                {isAdmin ? 'Admin boshqaruv paneli' : 'Shaxsiy kabinet'}
              </h2>
              {user && (
                <p className="text-xs text-slate-500 truncate">
                  {user.email} {isAdmin ? '· Administrator' : '· Foydalanuvchi'}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                Chiqish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!user ? (
            <div className="py-10 px-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-4">
              <ShieldCheck className="w-10 h-10 text-emerald-700 mx-auto" />
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-slate-900">
                  Google orqali tizimga kiring
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Platforma egasi (<span className="font-mono text-slate-800">{SUPER_ADMIN_EMAIL}</span>) Google bilan kirganda mahsulotlar, yangiliklar, taksilar va buyurtmalarni boshqarish huquqi avtomatik ochiladi.
                </p>
              </div>
              {errorMsg && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 max-w-md mx-auto">
                  {errorMsg}
                </p>
              )}
              <button
                type="button"
                onClick={() => void handleLogin()}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                Google hisob bilan kirish
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="space-y-6">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
                Siz <span className="font-medium text-slate-900">{user.email}</span> hisobi bilan kirdingiz. Bu yerda buyurtmalaringiz va taksi chaqiruvlaringiz holatini kuzatishingiz mumkin.
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Mening buyurtmalarim ({orders.length})
                </h3>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500">Hozircha buyurtmalar yo'q.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-4 bg-white border border-slate-200 rounded-xl space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-slate-900">
                            #{ord.orderNumber}
                          </span>
                          <span className="font-medium text-emerald-700">
                            {ORDER_STATUS_LABELS[ord.status]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {ord.address} · <span className="font-mono font-semibold text-slate-900">{formatUzs(ord.total)}</span>
                        </p>
                        {ord.status === 'new' && (
                          <button
                            type="button"
                            onClick={() => void updateOrderStatus(ord.id, 'cancelled')}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Buyurtmani bekor qilish
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Taksi chaqiruvlarim ({taxiBookings.length})
                </h3>
                {taxiBookings.length === 0 ? (
                  <p className="text-sm text-slate-500">Hozircha taksi chaqiruvlari yo'q.</p>
                ) : (
                  <div className="space-y-3">
                    {taxiBookings.map((ride) => (
                      <div
                        key={ride.id}
                        className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {ride.destinationName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ride.carModel} ({ride.plateNumber}) · {RIDE_STATUS_LABELS[ride.status]}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-900 shrink-0">
                          {formatUzs(ride.estimatedFare)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Admin Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                    tab === 'products' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Mahsulotlar ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('news')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                    tab === 'news' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  Yangiliklar ({news.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('taxis')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                    tab === 'taxis' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  Taksilar ({taxis.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                    tab === 'orders' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  Buyurtmalar ({orders.length + taxiBookings.length})
                </button>
              </div>

              {feedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              {/* Tab 1: Products */}
              {tab === 'products' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddProductSubmit}
                    className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-emerald-700" />
                      Yangi mahsulot qo'shish
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Mahsulot nomi
                        </label>
                        <input
                          type="text"
                          required
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          placeholder="Masalan: Parkent shirin bodomi"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Toifa
                        </label>
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        >
                          {DEFAULT_STORE_CATEGORIES.filter((c) => c !== 'Barchasi').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                          <option value="__custom__">+ Boshqa yangi toifa...</option>
                        </select>
                      </div>

                      {prodCategory === '__custom__' && (
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Yangi toifa nomi
                          </label>
                          <input
                            type="text"
                            required
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value)}
                            placeholder="Masalan: Qurilish mollari"
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Narxi (so'm)
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={prodPrice}
                          onChange={(e) => setProdPrice(e.target.value)}
                          placeholder="65000"
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          O'lchov birligi
                        </label>
                        <input
                          type="text"
                          value={prodUnit}
                          onChange={(e) => setProdUnit(e.target.value)}
                          placeholder="1 kg / 1 dona"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Sotuvchi / Do'kon
                        </label>
                        <input
                          type="text"
                          value={prodSeller}
                          onChange={(e) => setProdSeller(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Belgi (ixtiyoriy)
                        </label>
                        <input
                          type="text"
                          value={prodTag}
                          onChange={(e) => setProdTag(e.target.value)}
                          placeholder="Yangi / Chegirma / Tabiiy"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Mahsulot rasmini joylash (ixtiyoriy)
                        </label>
                        {prodImage ? (
                          <div className="flex items-center gap-3 p-2.5 bg-white border border-slate-200 rounded-lg">
                            <img
                              src={prodImage}
                              alt="Tanlangan mahsulot rasmi"
                              className="w-16 h-12 object-cover rounded-md border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-emerald-700">
                                Rasm yuklandi
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Hajmi: ~{Math.max(1, Math.round((prodImage.length * 3) / 4 / 1024))} KB
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setProdImage('')}
                              className="px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md"
                            >
                              O'chirish
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 px-3 py-3 text-sm bg-white border border-dashed border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/40 rounded-lg cursor-pointer transition-colors text-slate-700">
                            {prodImageBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                            ) : (
                              <ImagePlus className="w-4 h-4 text-emerald-700" />
                            )}
                            <span className="text-xs font-medium">
                              {prodImageBusy
                                ? 'Rasm tayyorlanmoqda...'
                                : 'Qurilmadan rasm tanlash (JPG, PNG)'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={prodImageBusy}
                              onChange={(e) => void handleImageFileSelect(e, 'product')}
                              className="sr-only"
                            />
                          </label>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Rasm bo'lmasa ikona turi
                        </label>
                        <select
                          value={prodIcon}
                          onChange={(e) => setProdIcon(e.target.value as IllustrationKey)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        >
                          <option value="generic">Umumiy mahsulot</option>
                          <option value="grocery">Oziq-ovqat</option>
                          <option value="tea">Choy / Giyohlar</option>
                          <option value="walnut">Quruq meva / Yong'oq</option>
                          <option value="grape">Meva / Uzum</option>
                          <option value="clothing">Kiyim-kechak</option>
                          <option value="electronics">Elektronika</option>
                          <option value="home">Uy-ro'zg'or</option>
                          <option value="pharmacy">Dorixona / Gigiyena</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Tavsif
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Mahsulot haqida qisqacha ma'lumot..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      {submitting ? 'Saqlanmoqda...' : 'Mahsulotni qo\'shish'}
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-slate-500">
                        Barcha mahsulotlar ({products.length})
                      </h4>
                      {products.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            void clearAllProducts().then(() =>
                              showToast('Barcha mahsulotlar o\'chirildi')
                            );
                          }}
                          className="text-xs font-medium text-red-600 hover:text-red-700 hover:underline"
                        >
                          Barchasini tozalash
                        </button>
                      )}
                    </div>
                    {products.length === 0 ? (
                      <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-500">
                        Hozircha mahsulotlar yo'q. Yuqoridagi shakl orqali o'zingiz mahsulot qo'shishingiz mumkin.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                        {products.map((item) => (
                          <div
                            key={item.id}
                            className="p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {item.category} · <span className="font-mono text-slate-800">{formatUzs(item.price)}</span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateProduct(item.id, { inStock: item.inStock === false })
                                }
                                className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                                  item.inStock !== false
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {item.inStock !== false ? 'Sotuvda' : 'Tugagan'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteProduct(item.id)}
                                aria-label={`${item.name} o'chirish`}
                                className="p-1.5 text-slate-400 hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: News */}
              {tab === 'news' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddNewsSubmit}
                    className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-emerald-700" />
                      Yangi yangilik chop etish
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Sarlavha
                        </label>
                        <input
                          type="text"
                          required
                          value={newsTitle}
                          onChange={(e) => setNewsTitle(e.target.value)}
                          placeholder="Parkentda yangi..."
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Toifa
                        </label>
                        <select
                          value={newsCategory}
                          onChange={(e) =>
                            setNewsCategory(e.target.value as NewsArticle['category'])
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        >
                          <option value="Jamiyat">Jamiyat</option>
                          <option value="Qishloq xo'jaligi">Qishloq xo'jaligi</option>
                          <option value="Turizm">Turizm</option>
                          <option value="Iqtisodiyot">Iqtisodiyot</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Muallif
                        </label>
                        <input
                          type="text"
                          value={newsAuthor}
                          onChange={(e) => setNewsAuthor(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Yangilik rasmini joylash (ixtiyoriy)
                        </label>
                        {newsImage ? (
                          <div className="flex items-center gap-3 p-2.5 bg-white border border-slate-200 rounded-lg">
                            <img
                              src={newsImage}
                              alt="Tanlangan yangilik rasmi"
                              className="w-16 h-12 object-cover rounded-md border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-emerald-700">
                                Rasm yuklandi
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Hajmi: ~{Math.max(1, Math.round((newsImage.length * 3) / 4 / 1024))} KB
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setNewsImage('')}
                              className="px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md"
                            >
                              O'chirish
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 px-3 py-3 text-sm bg-white border border-dashed border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/40 rounded-lg cursor-pointer transition-colors text-slate-700">
                            {newsImageBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                            ) : (
                              <ImagePlus className="w-4 h-4 text-emerald-700" />
                            )}
                            <span className="text-xs font-medium">
                              {newsImageBusy
                                ? 'Rasm tayyorlanmoqda...'
                                : 'Qurilmadan rasm tanlash (JPG, PNG)'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={newsImageBusy}
                              onChange={(e) => void handleImageFileSelect(e, 'news')}
                              className="sr-only"
                            />
                          </label>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Qisqacha mazmun
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={newsSummary}
                          onChange={(e) => setNewsSummary(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          To'liq matn
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={newsContent}
                          onChange={(e) => setNewsContent(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg"
                    >
                      {submitting ? 'Saqlanmoqda...' : 'Yangilikni joylash'}
                    </button>
                  </form>

                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                    {news.map((article) => (
                      <div
                        key={article.id}
                        className="p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {article.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {article.category} · {article.date}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteNews(article.id)}
                          aria-label={`${article.title} o'chirish`}
                          className="p-1.5 text-slate-400 hover:text-red-600 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Taxis */}
              {tab === 'taxis' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddTaxiSubmit}
                    className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-emerald-700" />
                      Yangi taksi qo'shish
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Haydovchi ismi
                        </label>
                        <input
                          type="text"
                          required
                          value={driverName}
                          onChange={(e) => setDriverName(e.target.value)}
                          placeholder="Masalan: Akmal Rustamov"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Avtomobil rusumi va rangi
                        </label>
                        <input
                          type="text"
                          required
                          value={carModel}
                          onChange={(e) => setCarModel(e.target.value)}
                          placeholder="Chevrolet Onix · Oq"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Davlat raqami
                        </label>
                        <input
                          type="text"
                          required
                          value={plateNumber}
                          onChange={(e) => setPlateNumber(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Tarif
                        </label>
                        <select
                          value={tariff}
                          onChange={(e) => setTariff(e.target.value as TaxiUnit['tariff'])}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        >
                          <option value="Ekonom">Ekonom</option>
                          <option value="Komfort">Komfort</option>
                          <option value="Tog' yo'li 4x4">Tog' yo'li 4x4</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Boshlang'ich narx (so'm)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={baseFare}
                          onChange={(e) => setBaseFare(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          1 km narxi (so'm)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={perKmRate}
                          onChange={(e) => setPerKmRate(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg"
                    >
                      {submitting ? 'Saqlanmoqda...' : 'Taksini qo\'shish'}
                    </button>
                  </form>

                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                    {taxis.map((taxi) => (
                      <div
                        key={taxi.id}
                        className="p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {taxi.carModel} ({taxi.plateNumber})
                          </p>
                          <p className="text-xs text-slate-500">
                            {taxi.driverName} · {taxi.tariff}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void updateTaxiAvailability(taxi.id, taxi.isAvailable === false)
                            }
                            className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                              taxi.isAvailable !== false
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {taxi.isAvailable !== false ? 'Bo\'sh' : 'Band'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteTaxi(taxi.id)}
                            aria-label={`${taxi.driverName} o'chirish`}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 4: Orders & Taxi Bookings */}
              {tab === 'orders' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Veb-do'kon buyurtmalari ({orders.length})
                    </h3>
                    {orders.length === 0 ? (
                      <p className="text-sm text-slate-500">Hozircha buyurtmalar kelib tushmagan.</p>
                    ) : (
                      <div className="space-y-3">
                        {orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-4 bg-white border border-slate-200 rounded-xl space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-semibold text-slate-900">
                                  #{ord.orderNumber}
                                </span>
                                <span className="text-xs text-slate-500 ml-2">
                                  {ord.customerName} · {ord.phone}
                                </span>
                              </div>
                              <select
                                value={ord.status}
                                onChange={(e) =>
                                  void updateOrderStatus(
                                    ord.id,
                                    e.target.value as OrderRecord['status']
                                  )
                                }
                                className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md"
                              >
                                {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                                  <option key={k} value={k}>
                                    {label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <p className="text-xs text-slate-600">
                              Manzil: {ord.address} · Jami:{' '}
                              <span className="font-mono font-semibold text-slate-900">
                                {formatUzs(ord.total)}
                              </span>
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Taksi chaqiruvlari ({taxiBookings.length})
                    </h3>
                    {taxiBookings.length === 0 ? (
                      <p className="text-sm text-slate-500">Hozircha taksi chaqiruvlari yo'q.</p>
                    ) : (
                      <div className="space-y-3">
                        {taxiBookings.map((ride) => (
                          <div
                            key={ride.id}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {ride.passengerName} → {ride.destinationName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {ride.carModel} ({ride.plateNumber}) ·{' '}
                                <span className="font-mono">{formatUzs(ride.estimatedFare)}</span>
                              </p>
                            </div>
                            <select
                              value={ride.status}
                              onChange={(e) =>
                                void updateTaxiBookingStatus(
                                  ride.id,
                                  e.target.value as TaxiBookingRecord['status']
                                )
                              }
                              className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md shrink-0"
                            >
                              {Object.entries(RIDE_STATUS_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
