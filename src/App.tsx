import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  Compass,
  Menu,
  ShoppingBag,
  X
} from 'lucide-react';
import { AdminDrawer } from './components/AdminDrawer';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { NewsSection } from './components/NewsSection';
import { MapModeTab, ParkentMapSection } from './components/ParkentMapSection';
import { ResilientImage } from './components/ResilientImage';
import { StoreSection } from './components/StoreSection';
import { AppLanguage, useLanguage } from './context/LanguageContext';
import { useParkentFirebase } from './context/ParkentFirebaseContext';
import { StoreProduct } from './data/parkentData';

const LANG_OPTIONS: Array<{ code: AppLanguage; label: string }> = [
  { code: 'uz', label: 'UZB' },
  { code: 'ru', label: 'RUS' },
  { code: 'en', label: 'ENG' }
];

export default function App() {
  const { isAdmin } = useParkentFirebase();
  const { lang, setLang, t } = useLanguage();
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeView, setActiveView] = useState<'home' | 'store'>('home');
  const [activeMapTab, setActiveMapTab] = useState<MapModeTab>('taxis');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<'products' | 'news' | 'taxis' | 'orders'>('products');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const openAdmin = (tab: 'products' | 'news' | 'taxis' | 'orders') => {
    setAdminTab(tab);
    setIsAdminOpen(true);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    const currentUrl = window.location.origin + window.location.pathname;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = currentUrl;
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;
  }, [lang]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: StoreProduct, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setAddedToast(product.name);
    setTimeout(() => {
      setAddedToast((current) => (current === product.name ? null : current));
    }, 2600);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const openStoreWindow = () => {
    setActiveView('store');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToMapTab = (tab: MapModeTab) => {
    setActiveView('home');
    setActiveMapTab(tab);
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('xarita');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const jumpToSection = (id: string) => {
    setActiveView('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Required Demo Key Quota Defense Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Bar: Top-Left UZB/RUS/ENG Language Switcher + Brand — 5 single-line nav links — Cart */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1 (Top-Left): Language Switcher (UZB / RUS / ENG) + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Tilni tanlash"
              className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-md"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.brand}
            </button>
          </div>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Asosiy bo'limlar"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => jumpToSection('yangiliklar')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.news}
            </button>
            <button
              type="button"
              onClick={openStoreWindow}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'store' ? 'text-emerald-700 font-semibold underline' : ''
              }`}
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('explore')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.map}
            </button>
            <button
              type="button"
              onClick={() => openAdmin('products')}
              className="hover:text-emerald-700 text-slate-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isAdmin ? t.nav.admin : t.nav.manage}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile drawer button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium bg-slate-900 hover:bg-emerald-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">
                {t.nav.cart} ({totalCartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            <button
              type="button"
              onClick={openStoreWindow}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg"
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('yangiliklar')}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              {t.nav.news}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('hotels')}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              {t.nav.hotels}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('shops')}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              {t.nav.shops}
            </button>
            <button
              type="button"
              onClick={() => openAdmin('products')}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              {isAdmin ? t.nav.admin : t.nav.manage}
            </button>
          </div>
        )}
      </header>

      {activeView === 'store' ? (
        /* Dedicated Web Store Window */
        <main id="top" className="flex-1">
          <StoreSection
            mode="window"
            onAddToCart={handleAddToCart}
            onOpenAdminProducts={() => openAdmin('products')}
            onBackHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      ) : (
        <main id="top" className="flex-1">
          {/* Hero Section */}
          <section className="py-12 lg:py-16 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left Column */}
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs font-medium text-emerald-700">
                    {t.hero.kicker}
                  </p>
                  <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
                    {t.hero.title}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    {t.hero.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={openStoreWindow}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {t.hero.openStoreBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToMapTab('explore')}
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.hero.openMapBtn}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Scenic Parkent Photography */}
                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
                    <ResilientImage
                      src="/src/assets/images/hero_parkent_valley_1796207734957.jpg"
                      alt="Parkent vodiysi, uzumzorlar va Chotqol tog' tizmasi manzarasi"
                      fallbackTitle="Parkent vodiysi"
                      className="w-full h-full lg:h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                      <p className="text-xs font-medium text-white/90">
                        {t.hero.photoCaption}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Quick Service Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => jumpToMapTab('taxis')}
                  className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-700 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Car className="w-5 h-5 text-emerald-700" />
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mb-1">
                    {t.quickCards.taxisTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t.quickCards.taxisDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToMapTab('hotels')}
                  className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-700 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Building2 className="w-5 h-5 text-emerald-700" />
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mb-1">
                    {t.quickCards.hotelsTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t.quickCards.hotelsDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToMapTab('shops')}
                  className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-700 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Compass className="w-5 h-5 text-emerald-700" />
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mb-1">
                    {t.quickCards.shopsTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t.quickCards.shopsDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openStoreWindow}
                  className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-700 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <ShoppingBag className="w-5 h-5 text-emerald-700" />
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mb-1">
                    {t.quickCards.storeTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t.quickCards.storeDesc}
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* Interactive Map, Nearby Taxis, Hotels & Shops */}
          <ParkentMapSection
            activeTab={activeMapTab}
            onTabChange={setActiveMapTab}
            onOpenAdminTaxis={() => openAdmin('taxis')}
          />

          {/* Parkent Web Store Preview (with dedicated window launcher) */}
          <StoreSection
            mode="preview"
            onAddToCart={handleAddToCart}
            onOpenAdminProducts={() => openAdmin('products')}
            onOpenStoreWindow={openStoreWindow}
          />

          {/* Parkent News */}
          <NewsSection onOpenAdminNews={() => openAdmin('news')} />
        </main>
      )}

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold text-slate-900">
              {t.footer.brandFull}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {t.footer.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => jumpToSection('yangiliklar')}
              className="hover:text-slate-900"
            >
              {t.nav.news}
            </button>
            <button
              type="button"
              onClick={openStoreWindow}
              className="hover:text-slate-900"
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="hover:text-slate-900"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('hotels')}
              className="hover:text-slate-900"
            >
              {t.nav.hotels}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('shops')}
              className="hover:text-slate-900"
            >
              {t.nav.shops}
            </button>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Admin & User Portal Drawer */}
      <AdminDrawer
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        initialTab={adminTab}
      />

      {/* Quick Cart Feedback Toast */}
      {addedToast && (
        <div className="fixed bottom-5 right-5 z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-xs sm:text-sm">
          <span>
            <span className="font-medium">{addedToast}</span> {t.store.addedToastSuffix}
          </span>
          <button
            type="button"
            onClick={() => {
              setAddedToast(null);
              setIsCartOpen(true);
            }}
            className="text-emerald-300 hover:text-emerald-200 font-semibold whitespace-nowrap"
          >
            {t.store.openCart}
          </button>
        </div>
      )}
    </div>
  );
}
