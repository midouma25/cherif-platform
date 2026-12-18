import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  Tag,
  SlidersHorizontal,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  Activity,
  Sparkles,
  Filter,
} from 'lucide-react';
import {
  getArticleTitle,
  getArticleExcerpt,
  getArticleTags,
  getArticleReadMinutes,
  getRelativeTimeLabel,
  getSurfaceClasses,
} from './dashboardUtils';

const PAGE_STEP = 12;

const PulseTab = ({
  articles = [],
  facets = { categories: [], tags: [] },
  savedArticleIds = [],
  readArticleIds = [],
  isLight,
  loading,
  error,
  savingId = '',
  togglingReadId = '',
  onRetry,
  onToggleSave,
  onToggleRead,
  onMarkRead,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedTag, setSelectedTag] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [showAllTags, setShowAllTags] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const surfaces = useMemo(() => getSurfaceClasses(isLight), [isLight]);

  const savedSet = useMemo(
    () => new Set(savedArticleIds.map((id) => String(id))),
    [savedArticleIds]
  );
  const readSet = useMemo(
    () => new Set(readArticleIds.map((id) => String(id))),
    [readArticleIds]
  );

  const counts = useMemo(() => {
    let read = 0;
    let saved = 0;
    articles.forEach((art) => {
      const id = String(art._id);
      if (readSet.has(id)) read += 1;
      if (savedSet.has(id)) saved += 1;
    });
    return {
      all: articles.length,
      unread: Math.max(0, articles.length - read),
      read,
      saved,
    };
  }, [articles, readSet, savedSet]);

  const categories = useMemo(() => {
    if (Array.isArray(facets?.categories) && facets.categories.length > 0) {
      return facets.categories;
    }
    const map = new Map();
    articles.forEach((art) => {
      const cat = String(art?.category || '').trim();
      if (!cat) return;
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [articles, facets?.categories]);

  const tags = useMemo(() => {
    if (Array.isArray(facets?.tags) && facets.tags.length > 0) {
      return facets.tags;
    }
    const map = new Map();
    articles.forEach((art) => {
      getArticleTags(art).forEach((tag) => {
        map.set(tag, (map.get(tag) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 24);
  }, [articles, facets?.tags]);

  const visibleTags = showAllTags ? tags : tags.slice(0, 10);

  const hasActiveFilters =
    query.trim() !== '' ||
    statusFilter !== 'all' ||
    selectedCategory !== 'ALL' ||
    selectedTag !== 'ALL' ||
    sortBy !== 'newest';

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setSelectedCategory('ALL');
    setSelectedTag('ALL');
    setSortBy('newest');
    setVisibleCount(PAGE_STEP);
  };

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = articles.filter((art) => {
      const artId = String(art._id);
      const isRead = readSet.has(artId);
      const isSaved = savedSet.has(artId);

      if (statusFilter === 'read' && !isRead) return false;
      if (statusFilter === 'unread' && isRead) return false;
      if (statusFilter === 'saved' && !isSaved) return false;

      if (
        selectedCategory !== 'ALL' &&
        String(art?.category || '').trim() !== selectedCategory
      ) {
        return false;
      }

      const artTags = getArticleTags(art);
      if (
        selectedTag !== 'ALL' &&
        !artTags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        getArticleTitle(art),
        getArticleExcerpt(art),
        art?.category,
        art?.authorName,
        ...artTags,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'views') {
        return (Number(b.views) || 0) - (Number(a.views) || 0);
      }
      if (sortBy === 'shortest') {
        return getArticleReadMinutes(a) - getArticleReadMinutes(b);
      }
      if (sortBy === 'longest') {
        return getArticleReadMinutes(b) - getArticleReadMinutes(a);
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [articles, query, statusFilter, selectedCategory, selectedTag, sortBy, readSet, savedSet]);

  const displayedArticles = filteredArticles.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredArticles.length - displayedArticles.length);

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
      {/* الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full ${
                isLight
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
              }`}
            >
              <Sparkles size={11} /> مُزامن مع حسابك في MongoDB
            </span>
          </div>
          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            مرصد XERIV Pulse
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            صفِّ المقالات حسب التصنيف والوسوم وحالة القراءة؛ سجل القراءة والمحفوظات ينتقل معك بين جميع أجهزتك.
          </p>
        </div>

        <Link
          to="/pulse"
          className={`border px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 w-fit transition-colors ${
            isLight
              ? 'bg-white border-slate-200 text-indigo-700 hover:bg-indigo-50'
              : 'bg-slate-900 border-slate-700 text-indigo-300 hover:bg-indigo-500/15'
          }`}
        >
          فتح صفحة Pulse الكاملة <ExternalLink size={15} />
        </Link>
      </div>

      {/* بطاقات الحالة السريعة (تعمل كفلاتر فورية) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            id: 'all',
            label: 'كل الإصدارات',
            count: counts.all,
            icon: <Activity size={17} />,
            tone: 'indigo',
          },
          {
            id: 'unread',
            label: 'غير مقروء',
            count: counts.unread,
            icon: <Circle size={17} />,
            tone: 'cyan',
          },
          {
            id: 'read',
            label: 'مقروء',
            count: counts.read,
            icon: <CheckCircle2 size={17} />,
            tone: 'emerald',
          },
          {
            id: 'saved',
            label: 'محفوظات حسابي',
            count: counts.saved,
            icon: <Bookmark size={17} />,
            tone: 'amber',
          },
        ].map((card) => {
          const isActive = statusFilter === card.id;
          const activeStyles = {
            indigo: isLight
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50',
            cyan: isLight
              ? 'bg-cyan-600 text-white border-cyan-600'
              : 'bg-cyan-500/20 text-cyan-200 border-cyan-500/50',
            emerald: isLight
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50',
            amber: isLight
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-amber-500/20 text-amber-200 border-amber-500/50',
          };

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setStatusFilter(card.id);
                setVisibleCount(PAGE_STEP);
              }}
              className={`border rounded-2xl p-4 text-right transition-all cursor-pointer ${
                isActive ? activeStyles[card.tone] : `${surfaces.card} hover:border-indigo-400/50`
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold ${isActive ? 'opacity-90' : 'text-slate-500'}`}>
                  {card.label}
                </span>
                <span className={isActive ? 'opacity-90' : 'text-slate-400'}>{card.icon}</span>
              </div>
              <p
                className={`text-2xl font-black font-mono ${
                  isActive ? '' : isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {loading ? '—' : card.count}
              </p>
            </button>
          );
        })}
      </div>

      {/* لوحة البحث والفلاتر والأرشيف */}
      <div className={`border rounded-3xl p-5 sm:p-6 space-y-5 ${surfaces.card}`}>
        {/* صف البحث والترتيب */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_STEP);
              }}
              placeholder="ابحث في العناوين، الملخصات، التصنيفات، أو الوسوم..."
              aria-label="بحث في مقالات Pulse"
              className={`w-full border rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none ${surfaces.input}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5">
              <SlidersHorizontal size={14} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="ترتيب المقالات"
                className={`border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer ${surfaces.input}`}
              >
                <option value="newest">الأحدث نشراً</option>
                <option value="shortest">الأقصر قراءة</option>
                <option value="longest">الأكثر تفصيلاً</option>
                <option value="views">الأكثر مشاهدة</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                }`}
              >
                <RotateCcw size={13} /> مسح الفلاتر
              </button>
            )}
          </div>
        </div>

        {/* فلاتر التصنيفات */}
        {categories.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Filter size={12} /> التصنيفات:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setVisibleCount(PAGE_STEP);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  selectedCategory === 'ALL'
                    ? isLight
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-indigo-500 text-white border-indigo-400'
                    : isLight
                    ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                الكل ({articles.length})
              </button>

              {categories.map((cat) => {
                const isActive = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(isActive ? 'ALL' : cat.name);
                      setVisibleCount(PAGE_STEP);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      isActive
                        ? isLight
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-indigo-500/25 text-indigo-200 border-indigo-500/50'
                        : isLight
                        ? 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                        : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    {cat.name} <span className="font-mono opacity-75">({cat.count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* فلاتر الوسوم */}
        {tags.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <Tag size={12} /> الوسوم الشائعة:
              </span>
              {tags.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags((prev) => !prev)}
                  className={`text-[11px] font-bold cursor-pointer hover:underline ${
                    isLight ? 'text-indigo-700' : 'text-indigo-400'
                  }`}
                >
                  {showAllTags ? 'عرض أقل' : `عرض كل الوسوم (${tags.length})`}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {visibleTags.map((tag) => {
                const isActive = selectedTag.toLowerCase() === tag.name.toLowerCase();
                return (
                  <button
                    key={tag.name}
                    type="button"
                    onClick={() => {
                      setSelectedTag(isActive ? 'ALL' : tag.name);
                      setVisibleCount(PAGE_STEP);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      isActive
                        ? isLight
                          ? 'bg-cyan-600 text-white border-cyan-600'
                          : 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40'
                        : isLight
                        ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        : 'bg-slate-950/70 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    #{tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* شريط عدد النتائج */}
        {!loading && !error && (
          <div
            className={`pt-3 border-t flex items-center justify-between text-xs text-slate-500 ${
              isLight ? 'border-slate-200/70' : 'border-slate-800/80'
            }`}
          >
            <span>
              النتائج المعروضة:{' '}
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>
                {filteredArticles.length}
              </strong>{' '}
              مقال
            </span>
            {selectedTag !== 'ALL' && (
              <span className="font-bold text-cyan-500">وسم نشط: #{selectedTag}</span>
            )}
          </div>
        )}

        {/* الحالات: خطأ / تحميل / فارغ / النتائج */}
        {error ? (
          <div
            className={`border rounded-2xl p-6 text-center ${
              isLight
                ? 'bg-rose-50/70 border-rose-200 text-rose-800'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
            }`}
          >
            <AlertTriangle size={24} className="mx-auto mb-2" />
            <p className="text-xs font-bold mb-3">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl border cursor-pointer ${
                isLight ? 'bg-white border-rose-200' : 'bg-slate-900 border-rose-500/30'
              }`}
            >
              <RefreshCw size={13} /> إعادة المحاولة
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className={`p-5 rounded-2xl border animate-pulse ${surfaces.subtle}`}>
                <div className="h-3 w-32 rounded bg-slate-500/20 mb-3" />
                <div className="h-4 w-4/5 rounded bg-slate-500/20 mb-2" />
                <div className="h-3 w-3/5 rounded bg-slate-500/15" />
              </div>
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className={`border border-dashed rounded-2xl p-10 text-center space-y-3 ${surfaces.subtle}`}>
            <Bookmark size={28} className="mx-auto text-slate-400" />
            <p className="text-sm font-bold text-slate-500">
              {statusFilter === 'saved'
                ? 'لا توجد مقالات محفوظة تطابق عوامل البحث الحالية.'
                : statusFilter === 'read'
                ? 'لم تعلّم أي مقالات كمقروءة بعد ضمن هذا التصنيف.'
                : 'لا توجد مقالات مطابقة للفلاتر أو عبارة البحث.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                <RotateCcw size={13} /> عرض كل المقالات
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedArticles.map((art) => {
                const artId = String(art._id);
                const isSaved = savedSet.has(artId);
                const isRead = readSet.has(artId);
                const excerpt = getArticleExcerpt(art);
                const artTags = getArticleTags(art);
                const readMinutes = getArticleReadMinutes(art);

                return (
                  <article
                    key={artId}
                    className={`group border rounded-2xl p-4 sm:p-5 transition-all flex flex-col justify-between gap-4 ${
                      isRead
                        ? isLight
                          ? 'bg-emerald-50/35 border-emerald-200/70'
                          : 'bg-emerald-950/15 border-emerald-500/20'
                        : isLight
                        ? 'bg-slate-50/90 hover:bg-white border-slate-200/80 hover:border-indigo-300'
                        : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800/80 hover:border-indigo-500/35'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-slate-500">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} /> {getRelativeTimeLabel(art.createdAt)}
                          </span>
                          <span>• {readMinutes} د قراءة</span>
                          {Number(art.views) > 0 && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Eye size={11} /> {art.views}
                            </span>
                          )}
                        </div>

                        {art.category && (
                          <span
                            className={`px-2 py-0.5 rounded-md ${
                              isLight
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-indigo-500/15 text-indigo-300'
                            }`}
                          >
                            {art.category}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/article/${artId}`}
                        onClick={() => onMarkRead?.(artId)}
                        className="block space-y-1.5"
                      >
                        <h3
                          className={`text-sm sm:text-base font-bold leading-relaxed line-clamp-2 transition-colors ${
                            isLight
                              ? 'text-slate-900 group-hover:text-indigo-700'
                              : 'text-slate-100 group-hover:text-indigo-300'
                          }`}
                        >
                          {getArticleTitle(art)}
                        </h3>
                        {excerpt && (
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {excerpt}
                          </p>
                        )}
                      </Link>

                      {artTags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {artTags.slice(0, 4).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => {
                                setSelectedTag(tag);
                                setVisibleCount(PAGE_STEP);
                              }}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border cursor-pointer transition-colors ${
                                selectedTag.toLowerCase() === tag.toLowerCase()
                                  ? isLight
                                    ? 'bg-cyan-600 text-white border-cyan-600'
                                    : 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40'
                                  : isLight
                                  ? 'bg-white text-slate-600 border-slate-200 hover:border-cyan-300'
                                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-cyan-300'
                              }`}
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      className={`pt-3 border-t flex items-center justify-between gap-2 ${
                        isLight ? 'border-slate-200/70' : 'border-slate-800/80'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={togglingReadId === artId}
                        onClick={() => onToggleRead?.(artId, !isRead)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                          isRead
                            ? isLight
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                            : isLight
                            ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {isRead ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                        <span>{isRead ? 'تمت القراءة' : 'تعليم كمقروء'}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={savingId === artId}
                          onClick={() => onToggleSave?.(art)}
                          aria-label={isSaved ? 'إزالة من المحفوظات' : 'حفظ المقال'}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                            isSaved
                              ? isLight
                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                              : isLight
                              ? 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Bookmark size={13} fill={isSaved ? 'currentColor' : 'none'} />
                          <span className="hidden sm:inline">{isSaved ? 'محفوظ' : 'حفظ'}</span>
                        </button>

                        <Link
                          to={`/article/${artId}`}
                          onClick={() => onMarkRead?.(artId)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                            isLight
                              ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                              : 'bg-indigo-500/25 text-indigo-200 border border-indigo-500/40 hover:bg-indigo-500/40'
                          }`}
                        >
                          اقرأ
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {remainingCount > 0 && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_STEP)}
                  className={`px-6 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  عرض المزيد ({remainingCount} متبقٍ)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PulseTab;