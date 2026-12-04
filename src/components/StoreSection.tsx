import { useMemo, useState } from 'react';
import {
  Apple,
  ArrowLeft,
  ArrowUpRight,
  Baby,
  BedDouble,
  BookOpen,
  Car,
  ChevronRight,
  Compass,
  Dumbbell,
  Flame,
  Footprints,
  Gamepad2,
  Gift,
  Hammer,
  Headphones,
  HeartHandshake,
  HeartPulse,
  Home,
  LayoutGrid,
  Leaf,
  Minus,
  Package,
  Palette,
  PawPrint,
  PenTool,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  SprayCan,
  Sprout,
  Trees,
  Tv,
  Watch,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useParkentFirebase } from '../context/ParkentFirebaseContext';
import { DEFAULT_STORE_CATEGORIES, StoreProduct } from '../data/parkentData';
import { ResilientImage } from './ResilientImage';

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Barchasi':
      return LayoutGrid;
    case "Uy, bog' va avto":
      return Trees;
    case 'Mebel':
      return BedDouble;
    case 'Turizm, baliq ovi va ovchilik':
      return Flame;
    case 'Elektronika':
      return Headphones;
    case 'Maishiy texnika':
      return Tv;
    case 'Kiyim':
    case 'Kiyim-kechak':
      return Shirt;
    case 'Poyabzallar':
      return Footprints;
    case 'Aksessuarlar':
      return Watch;
    case "Go'zallik va parvarish":
      return Sparkles;
    case 'Salomatlik':
    case 'Dorixona va gigiyena':
      return HeartPulse;
    case "Uy-ro'zg'or buyumlari":
      return Home;
    case "Qurilish va ta'mirlash":
      return Hammer;
    case 'Avtotovarlar':
      return Car;
    case 'Bolalar tovarlari':
      return Baby;
    case "O'yinchoqlar":
      return Gamepad2;
    case 'Xobbi va ijod':
      return Palette;
    case 'Sport va hordiq':
      return Dumbbell;
    case 'Oziq-ovqat mahsulotlari':
    case 'Oziq-ovqat':
    case 'Meva va sabzavotlar':
    case 'Asal va shirinliklar':
    case 'Quruq mevalar':
      return Apple;
    case 'Maishiy kimyoviy moddalar':
      return SprayCan;
    case 'Kanselyariya tovarlari':
      return PenTool;
    case 'Hayvonlar uchun tovarlar':
    case 'Hayvonlar':
      return PawPrint;
    case 'Kitoblar':
      return BookOpen;
    case "Dacha, bog' va tomorqa":
      return Sprout;
    case 'Reabilitatsiya uchun subsidiyalangan mahsulotlar':
      return HeartHandshake;
    case 'Choy va giyohlar':
      return Leaf;
    case "Kulolchilik va sovg'alar":
      return Gift;
    default:
      return category.toLowerCase().includes('turizm') ? Compass : Package;
  }
}

type SortOption = 'popular' | 'price-asc' | 'price-desc';

interface StoreSectionProps {
  mode?: 'preview' | 'window';
  initialCategory?: string;
  onAddToCart: (product: StoreProduct, quantity?: number) => void;
  onOpenAdminProducts?: () => void;
  onOpenStoreWindow?: () => void;
  onBackHome?: () => void;
}

export function formatUzs(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

export function StoreSection({
  mode = 'preview',
  initialCategory = 'Barchasi',
  onAddToCart,
  onOpenAdminProducts,
  onOpenStoreWindow,
  onBackHome
}: StoreSectionProps) {
  const { products, isAdmin } = useParkentFirebase();
  const { t, translateCategory } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [activeProduct, setActiveProduct] = useState<StoreProduct | null>(null);
  const [modalQty, setModalQty] = useState(1);

  const categories = useMemo(() => {
    const base = [...DEFAULT_STORE_CATEGORIES] as string[];
    products.forEach((p) => {
      if (p.category && !base.includes(p.category)) {
        base.push(p.category);
      }
    });
    return base;
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Barchasi: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const catMatch =
        selectedCategory === 'Barchasi' || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.seller.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const visibleProducts =
    mode === 'preview' && selectedCategory === 'Barchasi' && !searchQuery.trim()
      ? filteredProducts.slice(0, 9)
      : filteredProducts;

  const openProductModal = (product: StoreProduct) => {
    setActiveProduct(product);
    setModalQty(1);
  };

  const isWindow = mode === 'window';

  return (
    <section
      id="veb-dokon"
      className={
        isWindow
          ? 'py-8 lg:py-12 bg-[#FFF5EE] min-h-[calc(100vh-4rem)]'
          : 'py-16 lg:py-20 border-t border-orange-200/70 bg-[#FFF5EE]'
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isWindow && onBackHome && (
          <div className="mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.store.backHome}
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2">
              {isWindow ? t.store.windowKicker : t.store.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              {isWindow ? t.store.windowTitle : t.store.title}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.store.searchPlaceholder}
                aria-label={t.store.searchPlaceholder}
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort"
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <option value="popular">{t.store.sortPopular}</option>
              <option value="price-asc">{t.store.sortPriceAsc}</option>
              <option value="price-desc">{t.store.sortPriceDesc}</option>
            </select>

            {!isWindow && onOpenStoreWindow && (
              <button
                type="button"
                onClick={onOpenStoreWindow}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium bg-slate-900 hover:bg-emerald-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.store.openSeparateWindow}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}

            {isAdmin && onOpenAdminProducts && (
              <button
                type="button"
                onClick={onOpenAdminProducts}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                {t.store.addProductBtn}
              </button>
            )}
          </div>
        </div>

        {/* Category controls: horizontal strip in preview or mobile; sidebar + grid in dedicated window */}
        <div className={isWindow ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : ''}>
          {isWindow ? (
            <>
              {/* Desktop Category Sidebar */}
              <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 sticky top-20">
                <p className="text-xs font-semibold text-slate-500 px-2 pb-2 mb-2 border-b border-slate-100">
                  {t.store.categoriesTitle}
                </p>
                <div className="space-y-0.5 max-h-[70vh] overflow-y-auto pr-1">
                  {categories.map((category) => {
                    const active = selectedCategory === category;
                    const count = categoryCounts[category] || 0;
                    const Icon = getCategoryIcon(category);
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                          active
                            ? 'bg-emerald-700 text-white font-medium'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-emerald-100' : 'text-emerald-700'
                            }`}
                          />
                          <span className="truncate">{translateCategory(category)}</span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          {count > 0 && (
                            <span
                              className={`text-xs font-mono tabular-nums ${
                                active ? 'text-emerald-100' : 'text-slate-400'
                              }`}
                            >
                              {count}
                            </span>
                          )}
                          <ChevronRight
                            className={`w-3.5 h-3.5 ${
                              active ? 'text-emerald-100' : 'text-slate-300'
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Mobile Category Strip inside Window */}
              <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-2">
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  const Icon = getCategoryIcon(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-emerald-100' : 'text-emerald-700'}`} />
                      {translateCategory(category)}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
              {categories.map((category) => {
                const active = selectedCategory === category;
                const Icon = getCategoryIcon(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-emerald-100' : 'text-emerald-700'}`} />
                    {translateCategory(category)}
                  </button>
                );
              })}
            </div>
          )}

          <div className={isWindow ? 'lg:col-span-9' : ''}>
            {isWindow && (
              <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
                <span>
                  {translateCategory(selectedCategory)} ·{' '}
                  <span className="font-mono font-medium text-slate-800 tabular-nums">
                    {filteredProducts.length}
                  </span>{' '}
                  {t.store.totalFound}
                </span>
              </div>
            )}

            {visibleProducts.length === 0 ? (
              <div className="py-12 px-6 text-center bg-white border border-slate-200 rounded-xl space-y-3">
                <p className="text-sm text-slate-600">
                  {products.length === 0 ? t.store.noProductsMsg : t.store.emptyMsg}
                </p>
                {products.length === 0 ? (
                  onOpenAdminProducts && (
                    <button
                      type="button"
                      onClick={onOpenAdminProducts}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      {t.store.addProductBtn}
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('Barchasi');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                  >
                    {t.store.showAllBtn}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleProducts.map((product) => {
                  const outOfStock = product.inStock === false;
                  return (
                    <article
                      key={product.id}
                      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => openProductModal(product)}
                        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                          <ResilientImage
                            src={product.image}
                            alt={product.imageAlt || product.name}
                            fallbackTitle={product.name}
                            illustrationKey={product.illustrationKey}
                            category={product.category}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="p-5 pb-3">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                            <span className="truncate">
                              {translateCategory(product.category)}
                            </span>
                            {outOfStock ? (
                              <span className="text-red-600 font-medium shrink-0">
                                {t.store.outOfStock}
                              </span>
                            ) : product.tag ? (
                              <span className="text-emerald-700 font-medium shrink-0">
                                {product.tag}
                              </span>
                            ) : null}
                          </div>
                          <h3 className="text-base font-semibold text-slate-900 leading-snug mb-1 group-hover:text-emerald-800 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {product.unit} · {product.seller}
                          </p>
                        </div>
                      </button>

                      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-slate-100 mt-auto">
                        <span className="font-mono text-[15px] font-semibold text-slate-900 tabular-nums">
                          {formatUzs(product.price)}
                        </span>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product, 1)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                            outOfStock
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : 'bg-slate-900 text-white hover:bg-emerald-700'
                          }`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          {outOfStock ? t.store.outOfStock : t.store.addToCartBtn}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {!isWindow &&
              onOpenStoreWindow &&
              filteredProducts.length > visibleProducts.length && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={onOpenStoreWindow}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>
                      {t.store.openSeparateWindow} ({filteredProducts.length}{' '}
                      {t.store.totalFound})
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto md:h-full bg-slate-100">
                <ResilientImage
                  src={activeProduct.image}
                  alt={activeProduct.imageAlt || activeProduct.name}
                  fallbackTitle={activeProduct.name}
                  illustrationKey={activeProduct.illustrationKey}
                  category={activeProduct.category}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="text-xs text-emerald-700 font-medium">
                      {translateCategory(activeProduct.category)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveProduct(null)}
                      aria-label="Close"
                      className="p-1.5 -mt-1.5 -mr-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <h3
                    id="product-modal-title"
                    className="text-xl font-semibold text-slate-900 leading-snug mb-1.5"
                  >
                    {activeProduct.name}
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    {activeProduct.unit} · {activeProduct.seller}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {activeProduct.description}
                  </p>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {formatUzs(activeProduct.price)}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">
                      {t.store.quantityLabel}
                    </span>
                    <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease"
                        className="p-2 text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 text-sm font-mono font-semibold tabular-nums text-slate-900">
                        {modalQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalQty((q) => q + 1)}
                        aria-label="Increase"
                        className="p-2 text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={activeProduct.inStock === false}
                    onClick={() => {
                      onAddToCart(activeProduct, modalQty);
                      setActiveProduct(null);
                    }}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                  >
                    {activeProduct.inStock === false
                      ? t.store.outOfStock
                      : `${t.store.addWithPrice} · ${formatUzs(activeProduct.price * modalQty)}`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
