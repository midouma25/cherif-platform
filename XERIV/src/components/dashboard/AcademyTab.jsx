import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  GraduationCap,
  Presentation,
  Play,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  ArrowUpLeft,
  Award,
  Sparkles,
  Loader2,
  BookOpen,
} from 'lucide-react';
import {
  resolveMediaUrl,
  getAcademyItemPath,
  getAcademyTypeMeta,
  getProgressStatusMeta,
  computeAcademySummaryFromItems,
  formatSafeDate,
  getSurfaceClasses,
} from './dashboardUtils';

const AcademyTab = ({
  items = [],
  facets = { categories: [] },
  isLight,
  loading,
  error,
  savingProgressId = '',
  onRetry,
  onSaveProgress,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [expandedId, setExpandedId] = useState('');
  const [brokenImages, setBrokenImages] = useState({});

  const surfaces = useMemo(() => getSurfaceClasses(isLight), [isLight]);

  const summary = useMemo(() => computeAcademySummaryFromItems(items), [items]);

  const categories = useMemo(() => {
    if (Array.isArray(facets?.categories) && facets.categories.length > 0) {
      return facets.categories;
    }
    const map = new Map();
    items.forEach((item) => {
      const cat = String(item?.category || '').trim();
      if (!cat) return;
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [items, facets?.categories]);

  const hasActiveFilters =
    query.trim() !== '' ||
    typeFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    sortBy !== 'newest';

  const resetFilters = () => {
    setQuery('');
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSortBy('newest');
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (typeFilter === 'FORGE' && item.source !== 'forge') return false;
      if (typeFilter === 'DECK_COURSE' && item.subtype !== 'deck_course') return false;
      if (typeFilter === 'VISUAL_DECK' && item.subtype !== 'visual_deck') return false;

      const prog = item.progress || {};
      const isTrackable = (Number(item.modulesCount) || 0) > 0;
      const doneCount = Array.isArray(prog.completedModules) ? prog.completedModules.length : 0;
      const pct = Number(prog.percent) || 0;

      if (statusFilter === 'IN_PROGRESS' && !(isTrackable && doneCount > 0 && pct < 100)) {
        return false;
      }
      if (statusFilter === 'COMPLETED' && !(isTrackable && pct >= 100)) return false;
      if (statusFilter === 'NOT_STARTED' && !(isTrackable && doneCount === 0)) return false;

      if (
        categoryFilter !== 'ALL' &&
        String(item?.category || '').trim() !== categoryFilter
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        item.title,
        item.excerpt,
        item.category,
        item.authorName,
        item.triggerKeyword,
        item.targetOutcome,
        item.difficulty,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      const pctA = Number(a.progress?.percent) || 0;
      const pctB = Number(b.progress?.percent) || 0;
      if (sortBy === 'progress_desc') return pctB - pctA;
      if (sortBy === 'progress_asc') return pctA - pctB;
      if (sortBy === 'views') return (Number(b.views) || 0) - (Number(a.views) || 0);
      if (sortBy === 'name') {
        return String(a.title || '').localeCompare(String(b.title || ''), 'ar');
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [items, query, typeFilter, statusFilter, categoryFilter, sortBy]);

  const handleToggleModule = (item, moduleIdx) => {
    if (!onSaveProgress || savingProgressId === item._id) return;
    const current = Array.isArray(item.progress?.completedModules)
      ? item.progress.completedModules
      : [];
    const exists = current.includes(moduleIdx);
    const next = exists
      ? current.filter((idx) => idx !== moduleIdx)
      : [...current, moduleIdx].sort((a, b) => a - b);
    onSaveProgress(item, next);
  };

  const handleCompleteAll = (item) => {
    if (!onSaveProgress || savingProgressId === item._id) return;
    const total = Number(item.modulesCount) || 0;
    if (total <= 0) return;
    const allIndexes = Array.from({ length: total }, (_, idx) => idx);
    onSaveProgress(item, allIndexes);
  };

  const handleResetProgress = (item) => {
    if (!onSaveProgress || savingProgressId === item._id) return;
    onSaveProgress(item, []);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
      {/* الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full ${
                isLight
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              <Sparkles size={11} /> تقدّم الوحدات مُزامن بين MongoDB وصفحة Decks
            </span>
          </div>
          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            مركز التعلّم العملي (Forge & Decks)
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            تتبّع إنجازك وحدةً بوحدة، صفِّ بين كراش كورسات Forge والأدلة البصرية، واستكمل من حيث توقفت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/forge"
            className={`border px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-2 transition-colors ${
              isLight
                ? 'bg-white border-slate-200 text-amber-700 hover:bg-amber-50'
                : 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-amber-500/15'
            }`}
          >
            <GraduationCap size={15} /> مختبر Forge
          </Link>
          <Link
            to="/decks"
            className={`border px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-2 transition-colors ${
              isLight
                ? 'bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50'
                : 'bg-slate-900 border-slate-700 text-emerald-300 hover:bg-emerald-500/15'
            }`}
          >
            <Presentation size={15} /> فهرس Decks
          </Link>
        </div>
      </div>

      {/* ملخص التقدّم الإحصائي */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className={`border rounded-2xl p-4 sm:p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">المحتوى المتاح</span>
            <BookOpen size={17} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
          </div>
          <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {loading ? '—' : summary.totalItems}
          </p>
          <p className="text-[10px] font-bold text-slate-500 mt-1">
            {summary.forgeCoursesCount} Forge • {summary.decksCoursesCount + summary.visualDecksCount} Decks
          </p>
        </div>

        <div className={`border rounded-2xl p-4 sm:p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">مسارات بدأت فيها</span>
            <Play size={17} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
          </div>
          <p
            className={`text-2xl font-black font-mono ${
              isLight ? 'text-amber-700' : 'text-amber-400'
            }`}
          >
            {loading ? '—' : summary.startedCount}
          </p>
          <p className="text-[10px] font-bold text-slate-500 mt-1">
            من أصل {summary.trackableCount} مسار قابل للتتبّع
          </p>
        </div>

        <div className={`border rounded-2xl p-4 sm:p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">مسارات مكتملة</span>
            <Award size={17} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
          </div>
          <p
            className={`text-2xl font-black font-mono ${
              isLight ? 'text-emerald-700' : 'text-emerald-400'
            }`}
          >
            {loading ? '—' : summary.completedCount}
          </p>
          <p className="text-[10px] font-bold text-slate-500 mt-1">إنجاز 100% لجميع الوحدات</p>
        </div>

        <div className={`border rounded-2xl p-4 sm:p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">متوسط الإنجاز</span>
            <CheckCircle2 size={17} className={isLight ? 'text-indigo-600' : 'text-indigo-400'} />
          </div>
          <p
            className={`text-2xl font-black font-mono ${
              isLight ? 'text-indigo-700' : 'text-indigo-400'
            }`}
          >
            {loading ? '—' : `${summary.avgProgress}%`}
          </p>
          <div
            className={`h-1.5 rounded-full overflow-hidden mt-2 ${
              isLight ? 'bg-slate-200' : 'bg-slate-800'
            }`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${summary.avgProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* بطاقة استكمال المسار النشط */}
      {!loading && summary.resumeItem && (
        <div
          className={`border rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            isLight
              ? 'bg-gradient-to-l from-emerald-50 via-white to-cyan-50 border-emerald-200 shadow-sm'
              : 'bg-gradient-to-l from-emerald-950/35 via-[#0b1120] to-cyan-950/25 border-emerald-500/30'
          }`}
        >
          <div className="space-y-2 min-w-0 flex-1">
            <span
              className={`text-[11px] font-black inline-flex items-center gap-1.5 ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}
            >
              <Play size={13} /> استكمال من حيث توقفت
            </span>
            <h2
              className={`heading-xeriv font-['Alexandria',sans-serif] text-base sm:text-lg font-black truncate ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {summary.resumeItem.title}
            </h2>
            <div className="flex items-center gap-3">
              <div
                className={`h-2 flex-1 max-w-xs rounded-full overflow-hidden ${
                  isLight ? 'bg-emerald-100' : 'bg-slate-800'
                }`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-cyan-500 transition-all duration-500"
                  style={{ width: `${summary.resumeItem.percent}%` }}
                />
              </div>
              <span className="text-xs font-mono font-black text-emerald-500 shrink-0">
                {summary.resumeItem.completedCount}/{summary.resumeItem.totalModules} (
                {summary.resumeItem.percent}%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setExpandedId(summary.resumeItem._id)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
            >
              تحديد الوحدات
            </button>
            <Link
              to={summary.resumeItem.url}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>افتح المسار</span>
              <ArrowUpLeft size={15} />
            </Link>
          </div>
        </div>
      )}

      {/* الفلاتر وقائمة الكورسات والأدلة */}
      <div className={`border rounded-3xl p-5 sm:p-6 space-y-5 ${surfaces.card}`}>
        {/* الصف العلوي: البحث + التصنيف + الترتيب */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالعنوان، الكلمة المفتاحية، أو النتيجة..."
              aria-label="بحث في الكورسات والأدلة"
              className={`w-full border rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none ${surfaces.input}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {categories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="تصفية حسب التصنيف"
                className={`border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer ${surfaces.input}`}
              >
                <option value="ALL">كل التصنيفات</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} ({cat.count})
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center gap-1.5">
              <SlidersHorizontal size={14} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="ترتيب المحتوى التعلّمي"
                className={`border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer ${surfaces.input}`}
              >
                <option value="newest">الأحدث نشراً</option>
                <option value="progress_desc">الأكثر تقدماً</option>
                <option value="progress_asc">الأقل تقدماً</option>
                <option value="views">الأكثر مشاهدة</option>
                <option value="name">حسب الاسم</option>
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

        {/* تبويبات النوع وحالة التقدّم */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: `الكل (${summary.totalItems})` },
              { id: 'FORGE', label: `Forge (${summary.forgeCoursesCount})` },
              { id: 'DECK_COURSE', label: `كورسات Decks (${summary.decksCoursesCount})` },
              { id: 'VISUAL_DECK', label: `أدلة بصرية (${summary.visualDecksCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  typeFilter === tab.id
                    ? isLight
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-cyan-500/20 text-cyan-200 border-cyan-500/45'
                    : isLight
                    ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'كل الحالات' },
              { id: 'IN_PROGRESS', label: 'قيد التعلّم' },
              { id: 'COMPLETED', label: 'مكتمل' },
              { id: 'NOT_STARTED', label: 'لم يبدأ' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  statusFilter === pill.id
                    ? isLight
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40'
                    : isLight
                    ? 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* الحالات: خطأ / تحميل / فارغ / البطاقات */}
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
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className={`h-52 rounded-2xl border animate-pulse ${surfaces.subtle}`} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className={`border border-dashed rounded-2xl p-10 text-center space-y-3 ${surfaces.subtle}`}>
            <GraduationCap size={30} className="mx-auto text-slate-400" />
            <p className="text-sm font-bold text-slate-500">
              {items.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة حالياً.'
                : 'لا توجد عناصر مطابقة لعوامل التصفية الحالية.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
              >
                <RotateCcw size={13} /> إعادة ضبط الفلاتر
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredItems.map((item) => {
              const typeMeta = getAcademyTypeMeta(item, isLight);
              const progress = item.progress || {
                completedModules: [],
                totalModules: item.modulesCount || 0,
                percent: 0,
              };
              const statusMeta = getProgressStatusMeta(
                { ...progress, totalModules: item.modulesCount },
                isLight
              );
              const modules = Array.isArray(item.modules) ? item.modules : [];
              const isTrackable = item.modulesCount > 0 && modules.length > 0;
              const isExpanded = expandedId === item._id;
              const isSaving = savingProgressId === item._id;
              const doneSet = new Set(
                Array.isArray(progress.completedModules) ? progress.completedModules : []
              );

              const resolvedCover = resolveMediaUrl(item.coverImage);
              const showCover = Boolean(resolvedCover && !brokenImages[resolvedCover]);
              const itemPath = getAcademyItemPath(item);

              return (
                <article
                  key={`${item.source}-${item._id}`}
                  className={`border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${surfaces.subtle}`}
                >
                  <div>
                    {/* الغلاف المختصر */}
                    <div
                      className={`relative h-40 w-full overflow-hidden border-b ${
                        isLight
                          ? 'bg-gradient-to-br from-slate-100 via-white to-cyan-50 border-slate-200/80'
                          : 'bg-gradient-to-br from-[#0B1222] via-[#060B16] to-[#03060D] border-slate-800/80'
                      }`}
                    >
                      {showCover ? (
                        <img
                          src={resolvedCover}
                          alt={item.title}
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [resolvedCover]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center">
                          <div
                            className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${
                              isLight
                                ? 'bg-white border-slate-200 text-slate-700'
                                : 'bg-slate-900/90 border-slate-700 text-cyan-300'
                            }`}
                          >
                            {item.source === 'forge' ? (
                              <GraduationCap size={21} />
                            ) : (
                              <Presentation size={21} />
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                            {item.source === 'forge' ? 'XERIV // FORGE LAB' : 'XERIV // DECK'}
                          </span>
                        </div>
                      )}

                      <div className="absolute top-3 right-3 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-md ${typeMeta.badgeClass}`}
                        >
                          {typeMeta.shortLabel}
                        </span>
                      </div>

                      <div className="absolute top-3 left-3">
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-md ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                    </div>

                    {/* المحتوى */}
                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Layers size={12} />
                          {isTrackable
                            ? `${item.modulesCount} وحدات تطبيقية`
                            : `${item.slideCount || 0} شرائح`}
                        </span>
                        {item.estimatedDuration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> {item.estimatedDuration}
                          </span>
                        )}
                        {item.createdAt && (
                          <span>• {formatSafeDate(item.createdAt)}</span>
                        )}
                      </div>

                      <Link to={itemPath} className="block group">
                        <h3
                          className={`heading-xeriv font-['Alexandria',sans-serif] text-base font-black leading-snug line-clamp-2 transition-colors ${
                            isLight
                              ? 'text-slate-900 group-hover:text-cyan-700'
                              : 'text-white group-hover:text-cyan-300'
                          }`}
                        >
                          {item.title}
                        </h3>
                      </Link>

                      {item.excerpt && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {item.excerpt}
                        </p>
                      )}

                      {isTrackable && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-500">
                              المنجز: {doneSet.size} / {item.modulesCount} وحدة
                            </span>
                            <span className={`font-mono font-black ${typeMeta.accentText}`}>
                              {progress.percent}%
                            </span>
                          </div>
                          <div
                            className={`h-2 rounded-full overflow-hidden ${
                              isLight ? 'bg-slate-200/80' : 'bg-slate-800'
                            }`}
                          >
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-cyan-500 transition-all duration-300"
                              style={{ width: `${progress.percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* شريط الأزرار وقائمة الوحدات */}
                  <div
                    className={`px-5 pb-5 pt-3 border-t space-y-3 ${
                      isLight ? 'border-slate-200/70' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {isTrackable ? (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? '' : item._id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            isLight
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                              : 'bg-slate-950/60 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {isSaving ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : isExpanded ? (
                            <ChevronUp size={14} />
                          ) : (
                            <ChevronDown size={14} />
                          )}
                          <span>{isExpanded ? 'إخفاء الوحدات' : 'تتبّع الوحدات'}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-500">
                          {item.triggerKeyword ? `💬 "${item.triggerKeyword}"` : item.category}
                        </span>
                      )}

                      <Link
                        to={itemPath}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                          item.source === 'forge'
                            ? 'bg-amber-600 hover:bg-amber-500 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        <span>
                          {doneSet.size > 0 && progress.percent < 100
                            ? 'استكمال'
                            : isTrackable
                            ? 'فتح المسار'
                            : 'تصفح الشرائح'}
                        </span>
                        <ArrowUpLeft size={14} />
                      </Link>
                    </div>

                    {/* قائمة الوحدات التفاعلية */}
                    {isTrackable && isExpanded && (
                      <div
                        className={`border rounded-2xl p-3.5 space-y-2.5 ${
                          isLight
                            ? 'bg-white border-slate-200/90'
                            : 'bg-slate-950/70 border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-500/15">
                          <span className="text-[11px] font-black text-slate-500">
                            اضغط على أي وحدة لحفظ إنجازها فوراً:
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isSaving || doneSet.size === item.modulesCount}
                              onClick={() => handleCompleteAll(item)}
                              className={`text-[10px] font-black cursor-pointer disabled:opacity-40 hover:underline ${
                                isLight ? 'text-emerald-700' : 'text-emerald-400'
                              }`}
                            >
                              إكمال الكل
                            </button>
                            <span className="text-slate-400">•</span>
                            <button
                              type="button"
                              disabled={isSaving || doneSet.size === 0}
                              onClick={() => handleResetProgress(item)}
                              className={`text-[10px] font-black cursor-pointer disabled:opacity-40 hover:underline ${
                                isLight ? 'text-rose-700' : 'text-rose-400'
                              }`}
                            >
                              تصفير
                            </button>
                          </div>
                        </div>

                        <div className="max-h-60 overflow-y-auto space-y-1.5 pl-1">
                          {modules.map((mod) => {
                            const isDone = doneSet.has(mod.index);
                            return (
                              <button
                                key={mod.index}
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleToggleModule(item, mod.index)}
                                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-right text-xs transition-colors cursor-pointer disabled:opacity-60 ${
                                  isDone
                                    ? isLight
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                      : 'bg-emerald-500/12 border-emerald-500/30 text-emerald-200'
                                    : isLight
                                    ? 'bg-slate-50 border-slate-200/70 text-slate-700 hover:bg-slate-100'
                                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                                }`}
                              >
                                <div className="flex items-start gap-2 min-w-0">
                                  {isDone ? (
                                    <CheckCircle2
                                      size={15}
                                      className="shrink-0 mt-0.5 text-emerald-500"
                                    />
                                  ) : (
                                    <Circle
                                      size={15}
                                      className="shrink-0 mt-0.5 text-slate-400"
                                    />
                                  )}
                                  <span
                                    className={`leading-relaxed truncate ${
                                      isDone ? 'font-bold line-through opacity-80' : 'font-bold'
                                    }`}
                                  >
                                    {mod.index + 1}. {mod.title}
                                  </span>
                                </div>
                                {mod.duration && (
                                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                    {mod.duration}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademyTab;