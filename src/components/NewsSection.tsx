import { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useParkentFirebase } from '../context/ParkentFirebaseContext';
import { NewsArticle } from '../data/parkentData';
import { ResilientImage } from './ResilientImage';

const NEWS_CATEGORIES = [
  'Barchasi',
  'Jamiyat',
  'Qishloq xo\'jaligi',
  'Turizm',
  'Iqtisodiyot'
] as const;

interface NewsSectionProps {
  onOpenAdminNews?: () => void;
}

export function NewsSection({ onOpenAdminNews }: NewsSectionProps) {
  const { news, isAdmin } = useParkentFirebase();
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return news.filter((article) => {
      const matchesCat =
        selectedCategory === 'Barchasi' || article.category === selectedCategory;
      const matchesQuery =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [news, selectedCategory, searchQuery]);

  const photoStories = filteredArticles.filter((a) => Boolean(a.image));
  const editorialStories = filteredArticles.filter((a) => !a.image);

  return (
    <section id="yangiliklar" className="py-16 lg:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2">
              {t.news.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              {t.news.title}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.news.searchPlaceholder}
                aria-label={t.news.searchPlaceholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              />
            </div>

            {isAdmin && onOpenAdminNews && (
              <button
                type="button"
                onClick={onOpenAdminNews}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                {t.news.addNewsBtn}
              </button>
            )}
          </div>
        </div>

        {/* Category segmented tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
          {NEWS_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredArticles.length === 0 ? (
          <div className="py-12 px-6 text-center bg-slate-50 border border-slate-200 rounded-xl">
            <p className="text-sm text-slate-600 mb-3">
              Ushbu so'rov bo'yicha yangilik topilmadi.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Barchasi');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {photoStories.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {photoStories.map((article) => (
                  <article
                    key={article.id}
                    className="group flex flex-col bg-slate-50 border border-slate-200 rounded-xl overflow-hidden transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="text-left flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200">
                        <ResilientImage
                          src={article.image}
                          alt={article.imageAlt || article.title}
                          fallbackTitle={article.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2.5 tabular-nums">
                            <span className="font-medium text-emerald-700">
                              {article.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{article.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>{article.readTime}</span>
                          </div>
                          <h3 className="text-xl font-semibold text-slate-900 leading-snug mb-2.5 group-hover:text-emerald-800 transition-colors">
                            {article.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {article.summary}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 group-hover:text-emerald-700">
                          Batafsil o'qish
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            )}

            {editorialStories.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {editorialStories.map((article, idx) => (
                  <article
                    key={article.id}
                    className="group bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="text-left flex flex-col flex-1 justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-3 tabular-nums">
                          <span className="font-mono text-slate-400">
                            0{idx + 1}.
                          </span>
                          <span>{article.date}</span>
                        </div>
                        <p className="text-xs font-medium text-emerald-700 mb-1.5">
                          {article.category}
                        </p>
                        <h3 className="text-lg font-semibold text-slate-900 leading-snug mb-2 group-hover:text-emerald-800 transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {article.summary}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                        <span>{article.author}</span>
                        <span className="font-medium text-slate-900 group-hover:text-emerald-700 inline-flex items-center gap-1">
                          O'qish
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span className="font-medium text-emerald-700">
                  {activeArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.date}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Maqolani yopish"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <h3
                id="article-modal-title"
                className="text-2xl font-semibold text-slate-900 leading-snug text-balance"
              >
                {activeArticle.title}
              </h3>
              <p className="text-xs text-slate-500">
                Muallif: <span className="text-slate-800 font-medium">{activeArticle.author}</span>
              </p>

              {activeArticle.image && (
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-100">
                  <ResilientImage
                    src={activeArticle.image}
                    alt={activeArticle.imageAlt || activeArticle.title}
                    fallbackTitle={activeArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-base font-medium text-slate-800 leading-relaxed">
                {activeArticle.summary}
              </p>

              <div className="space-y-4 text-[15px] text-slate-600 leading-relaxed">
                {activeArticle.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
