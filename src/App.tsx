import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Menu,
  Mic,
  ShoppingBag,
  Type,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { AdminDrawer } from './components/AdminDrawer';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { DirectionWorkspace, getDirectionIcon } from './components/DirectionWorkspace';
import { NewsSection } from './components/NewsSection';
import { MapModeTab, ParkentMapSection } from './components/ParkentMapSection';
import { ResilientImage } from './components/ResilientImage';
import { StoreSection } from './components/StoreSection';
import { AppLanguage, useLanguage } from './context/LanguageContext';
import { useParkentFirebase } from './context/ParkentFirebaseContext';
import { StoreProduct } from './data/parkentData';
import { DirectionId, EIGHT_DIRECTIONS } from './data/parkentHubData';

const LANG_OPTIONS: Array<{ code: AppLanguage; label: string }> = [
  { code: 'uz', label: 'UZB' },
  { code: 'ru', label: 'RUS' },
  { code: 'en', label: 'ENG' }
];

export default function App() {
  const { isAdmin } = useParkentFirebase();
  const { lang, setLang, t } = useLanguage();
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeView, setActiveView] = useState<'home' | 'direction' | 'store'>('home');
  const [selectedDirection, setSelectedDirection] = useState<DirectionId>('tourism');
  const [activeMapTab, setActiveMapTab] = useState<MapModeTab>('taxis');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<'products' | 'news' | 'taxis' | 'orders'>('products');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Accessibility: Large Font Mode & Voice Assistant
  const [largeFont, setLargeFont] = useState<boolean>(() => {
    try {
      return localStorage.getItem('parkent_large_font') === '1';
    } catch {
      return false;
    }
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('large-font', largeFont);
    try {
      localStorage.setItem('parkent_large_font', largeFont ? '1' : '0');
    } catch {
      // ignore storage failure
    }
  }, [largeFont]);

  const stopSpeech = useCallback(() => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      try {
        if (!('speechSynthesis' in window)) {
          setVoiceFeedback(
            lang === 'ru'
              ? 'Озвучивание не поддерживается этим браузером.'
              : lang === 'en'
              ? 'Voice playback is not supported in this browser.'
              : 'Ushbu brauzerda ovozli o‘qish qo‘llab-quvvatlanmaydi.'
          );
          return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const targetLang = lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ';
        const voices = window.speechSynthesis.getVoices();
        const matched = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
        utterance.lang = matched ? matched.lang : targetLang;
        if (matched) {
          utterance.voice = matched;
        }
        utterance.rate = 0.96;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [lang]
  );

  useEffect(() => {
    return () => {
      stopSpeech();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [stopSpeech]);

  const openDirection = (dirId: DirectionId) => {
    setSelectedDirection(dirId);
    setActiveView('direction');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVoiceCommand = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      speakText(t.a11y.voiceHint);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec = new (SpeechRec as any)();
      rec.lang = lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setIsListening(true);
      setVoiceFeedback(null);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (event: any) => {
        const transcript: string = String(event?.results?.[0]?.[0]?.transcript || '').toLowerCase();
        setIsListening(false);
        setVoiceFeedback(`"${transcript}"`);
        if (transcript.includes('turizm') || transcript.includes('тур') || transcript.includes('tour')) {
          openDirection('tourism');
        } else if (transcript.includes('xizmat') || transcript.includes('услуг') || transcript.includes('service')) {
          openDirection('services');
        } else if (
          transcript.includes('transport') ||
          transcript.includes('taksi') ||
          transcript.includes('такси') ||
          transcript.includes('avtobus')
        ) {
          openDirection('transport');
        } else if (transcript.includes('aholi') || transcript.includes('mahalla') || transcript.includes('жител')) {
          openDirection('residents');
        } else if (transcript.includes('ovqat') || transcript.includes('kafe') || transcript.includes('питан') || transcript.includes('еда')) {
          openDirection('dining');
        } else if (transcript.includes('talim') || transcript.includes("ta'lim") || transcript.includes('образов') || transcript.includes('maktab')) {
          openDirection('education');
        } else if (transcript.includes('tadbir') || transcript.includes('концерт') || transcript.includes('event')) {
          openDirection('events');
        } else if (transcript.includes('elon') || transcript.includes("e'lon") || transcript.includes('savdo') || transcript.includes('объяв')) {
          openDirection('classifieds');
        } else if (transcript.includes('dokon') || transcript.includes("do'kon") || transcript.includes('магазин') || transcript.includes('store')) {
          openStoreWindow();
        } else if (transcript.includes('xarita') || transcript.includes('карт') || transcript.includes('map')) {
          jumpToMapTab('explore');
        } else {
          speakText(t.a11y.voiceHint);
        }
      };

      rec.onerror = () => {
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      rec.start();
    } catch {
      setIsListening(false);
      speakText(t.a11y.voiceHint);
    }
  };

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
    }, 60);
  };

  const jumpToSection = (id: string) => {
    setActiveView('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF6] text-slate-900">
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

      {/* Clean 3-Zone Top Bar: Language + Brand | 5 Single-line Nav Links | Cart Button */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b-2 border-emerald-700/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Language Switcher (UZB / RUS / ENG) + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Tilni tanlash"
              className="inline-flex items-center p-0.5 bg-emerald-50 border border-emerald-200 rounded-lg"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'text-emerald-900 hover:bg-emerald-100'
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
              className="font-display text-xl font-bold tracking-tight text-emerald-900 whitespace-nowrap shrink-0"
            >
              {t.brand}
            </button>
          </div>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Asosiy bo'limlar"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700"
          >
            <button
              type="button"
              onClick={() => jumpToSection('yonalishlar')}
              className={`hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'direction' ? 'text-emerald-700 underline' : ''
              }`}
            >
              {t.nav.directions}
            </button>
            <button
              type="button"
              onClick={openStoreWindow}
              className={`hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'store' ? 'text-emerald-700 underline' : ''
              }`}
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('explore')}
              className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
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

          {/* Zone 3: 1 Primary Action + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span className="tabular-nums">
                {t.nav.cart} ({totalCartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              className="md:hidden p-2 rounded-lg text-emerald-900 hover:bg-emerald-50"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Simple Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-emerald-100 bg-white px-4 py-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => jumpToSection('yonalishlar')}
              className="w-full text-left px-4 py-3 text-base font-bold text-emerald-900 hover:bg-emerald-50 rounded-xl"
            >
              {t.nav.directions}
            </button>
            <button
              type="button"
              onClick={openStoreWindow}
              className="w-full text-left px-4 py-3 text-base font-bold text-emerald-800 hover:bg-emerald-50 rounded-xl"
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="w-full text-left px-4 py-3 text-base font-semibold text-slate-800 hover:bg-emerald-50 rounded-xl"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('explore')}
              className="w-full text-left px-4 py-3 text-base font-semibold text-slate-800 hover:bg-emerald-50 rounded-xl"
            >
              {t.nav.map}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('yangiliklar')}
              className="w-full text-left px-4 py-3 text-base font-semibold text-slate-800 hover:bg-emerald-50 rounded-xl"
            >
              {t.nav.news}
            </button>
            <button
              type="button"
              onClick={() => openAdmin('products')}
              className="w-full text-left px-4 py-3 text-base font-bold text-slate-900 hover:bg-emerald-50 rounded-xl"
            >
              {isAdmin ? t.nav.admin : t.nav.manage}
            </button>
          </div>
        )}
      </header>

      {activeView === 'store' ? (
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
      ) : activeView === 'direction' ? (
        <main id="top" className="flex-1">
          <DirectionWorkspace
            directionId={selectedDirection}
            onSelectDirection={openDirection}
            onBackAll={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenStore={openStoreWindow}
            onJumpToMap={jumpToMapTab}
            onJumpToNews={() => jumpToSection('yangiliklar')}
            onSpeak={speakText}
          />
        </main>
      ) : (
        <main id="top" className="flex-1">
          {/* Natural Green + Crisp White + Warm Gold Hero with Accessibility Bar */}
          <section className="py-8 lg:py-12 bg-gradient-to-b from-emerald-800 via-emerald-800 to-[#F6FAF6]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              {/* Accessibility & Voice Helper Toolbar (Large Font + Voice Reader + Voice Command) */}
              <div className="bg-white/95 border-2 border-emerald-700/20 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLargeFont((v) => !v)}
                    aria-pressed={largeFont}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold border-2 transition-colors ${
                      largeFont
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-emerald-900 border-emerald-200 hover:border-emerald-700'
                    }`}
                  >
                    <Type className="w-4 h-4" />
                    {largeFont ? t.a11y.normalFont : t.a11y.largeFont}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking
                        ? stopSpeech()
                        : speakText(`${t.hero.title}. ${t.a11y.voiceHint}`)
                    }
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold transition-colors ${
                      isSpeaking
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    {isSpeaking ? t.a11y.voiceStop : t.a11y.voiceRead}
                  </button>

                  <button
                    type="button"
                    onClick={handleVoiceCommand}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold border-2 transition-colors ${
                      isListening
                        ? 'bg-emerald-700 text-white border-emerald-900'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    {isListening ? t.a11y.voiceListening : t.a11y.voiceMic}
                  </button>
                </div>

                {voiceFeedback && (
                  <p className="text-sm font-semibold text-emerald-900 px-2">
                    {voiceFeedback}
                  </p>
                )}
              </div>

              {/* Hero Content */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-emerald-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <p className="text-sm font-bold text-emerald-700">
                    {t.hero.kicker}
                  </p>
                  <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
                    {t.hero.title}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl">
                    {t.hero.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <button
                      type="button"
                      onClick={openStoreWindow}
                      className="inline-flex items-center gap-2.5 px-6 py-4 bg-emerald-700 hover:bg-emerald-800 text-white text-base font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
                    >
                      <ShoppingBag className="w-5 h-5 text-amber-300" />
                      {t.hero.openStoreBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToMapTab('taxis')}
                      className="inline-flex items-center gap-2 px-6 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 text-base font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
                    >
                      <Compass className="w-5 h-5" />
                      {t.hero.openMapBtn}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative h-64 sm:h-80 lg:h-[340px] rounded-2xl overflow-hidden border-2 border-emerald-100 bg-emerald-100">
                    <ResilientImage
                      src="/src/assets/images/hero_parkent_valley_1796207734957.jpg"
                      alt="Parkent vodiysi, uzumzorlar va Chotqol tog' tizmasi manzarasi"
                      fallbackTitle="Parkent vodiysi"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                      <p className="text-xs sm:text-sm font-semibold text-amber-200">
                        {t.hero.photoCaption}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* IMMEDIATE FIRST-SCREEN 8 MAIN DIRECTIONS HUB */}
              <div id="yonalishlar" className="space-y-5 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-emerald-800">{t.hub.kicker}</p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                      {t.hub.title}
                    </h2>
                    <p className="text-base text-slate-700 mt-1">{t.hub.subtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {EIGHT_DIRECTIONS.map((dir) => {
                    const DirIcon = getDirectionIcon(dir.id);
                    return (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() => openDirection(dir.id)}
                        className="text-left p-5 sm:p-6 bg-white border-2 border-emerald-200 hover:border-emerald-700 hover:shadow-md rounded-2xl transition-all flex flex-col justify-between gap-4 group min-h-[190px]"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="w-12 h-12 rounded-xl bg-emerald-700 text-amber-300 flex items-center justify-center shrink-0">
                              <DirIcon className="w-6 h-6" />
                            </div>
                            <span className="text-sm font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">
                              {dir.num}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800">
                            {dir.title[lang]}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {dir.shortDesc[lang]}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-emerald-100 flex items-center justify-between text-sm font-bold text-emerald-800">
                          <span>{t.hub.openBtn}</span>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400 text-slate-950 group-hover:bg-amber-300 transition-colors">
                            <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Map, Nearby Taxis, Hotels & Shops */}
          <ParkentMapSection
            activeTab={activeMapTab}
            onTabChange={setActiveMapTab}
            onOpenAdminTaxis={() => openAdmin('taxis')}
          />

          {/* Parkent Web Store Preview */}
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

      {/* Natural Green & White Footer */}
      <footer className="bg-emerald-900 text-white py-10 border-t border-emerald-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold text-amber-300">
              {t.footer.brandFull}
            </p>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              {t.footer.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-emerald-50">
            <button
              type="button"
              onClick={() => jumpToSection('yonalishlar')}
              className="hover:text-amber-300"
            >
              {t.nav.directions}
            </button>
            <button
              type="button"
              onClick={openStoreWindow}
              className="hover:text-amber-300"
            >
              {t.nav.store}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('taxis')}
              className="hover:text-amber-300"
            >
              {t.nav.taxis}
            </button>
            <button
              type="button"
              onClick={() => jumpToMapTab('hotels')}
              className="hover:text-amber-300"
            >
              {t.nav.hotels}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('yangiliklar')}
              className="hover:text-amber-300"
            >
              {t.nav.news}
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
        <div className="fixed bottom-5 right-5 z-40 bg-emerald-900 text-white px-5 py-3.5 rounded-xl shadow-lg border border-emerald-700 flex items-center gap-3 text-sm">
          <span>
            <span className="font-bold">{addedToast}</span> {t.store.addedToastSuffix}
          </span>
          <button
            type="button"
            onClick={() => {
              setAddedToast(null);
              setIsCartOpen(true);
            }}
            className="text-amber-300 hover:text-amber-200 font-bold whitespace-nowrap"
          >
            {t.store.openCart}
          </button>
        </div>
      )}
    </div>
  );
}
