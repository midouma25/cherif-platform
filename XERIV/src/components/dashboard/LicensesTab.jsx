
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  ArrowUpLeft,
  Terminal,
  KeyRound,
  RefreshCw,
  AlertTriangle,
  Layers,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import LicenseCard from './LicenseCard';
import { exportLicensesToCsv, getSurfaceClasses } from './dashboardUtils';

const LicensesTab = ({
  licenses = [],
  systems = [],
  isLight,
  loading,
  error,
  onRetry,
  revealedKeys,
  copiedId,
  copiedSupportId,
  onToggleReveal,
  onCopyKey,
  onCopySupport,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [includeFullInCsv, setIncludeFullInCsv] = useState(false);

  const surfaces = getSurfaceClasses(isLight);

  const stats = useMemo(() => {
    const active = licenses.filter((l) => l.status === 'active').length;
    const suspended = licenses.filter((l) => l.status === 'suspended').length;
    return { total: licenses.length, active, suspended };
  }, [licenses]);

  const filteredLicenses = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = licenses.filter((lic) => {
      if (statusFilter !== 'all' && lic.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (lic.systemName || '').toLowerCase().includes(q) ||
        (lic.licenseKey || '').toLowerCase().includes(q) ||
        (lic.matchedSystem?.category || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') {
        return String(a.systemName || '').localeCompare(String(b.systemName || ''), 'ar');
      }
      const timeA = a.issuedAt ? new Date(a.issuedAt).getTime() : 0;
      const timeB = b.issuedAt ? new Date(b.issuedAt).getTime() : 0;
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [licenses, query, statusFilter, sortBy]);

  const handleExport = () => {
    if (filteredLicenses.length === 0) return;
    exportLicensesToCsv(filteredLicenses, { includeFullKeys: includeFullInCsv });
    onNotify?.(
      includeFullKeys
        ? 'تم تصدير التراخيص بملف CSV بالمفاتيح الكاملة.'
        : 'تم تصدير التراخيص بملف CSV بمفاتيح مقنّعة.'
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            إدارة تراخيص الأنظمة (B2B)
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            تصفّح تراخيصك المرتبطة بقاعدة البيانات، راجع تفاصيل الأنظمة المطابقة، وصدّر سجلك بملف CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {licenses.length > 0 && (
            <button
              type="button"
              onClick={handleExport}
              className={`border px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Download size={15} /> تصدير CSV
            </button>
          )}
          <Link
            to="/systems"
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2"
          >
            استكشاف الأنظمة <ArrowUpLeft size={16} />
          </Link>
        </div>
      </div>

      {/* ملخص إحصائي سريع للتراخيص */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي التراخيص</span>
            <KeyRound size={17} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
          </div>
          <p className={`text-3xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {loading ? '—' : stats.total}
          </p>
        </div>
        <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">التراخيص النشطة</span>
            <ShieldCheck size={17} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
          </div>
          <p
            className={`text-3xl font-black font-mono ${
              isLight ? 'text-emerald-700' : 'text-emerald-400'
            }`}
          >
            {loading ? '—' : stats.active}
          </p>
        </div>
        <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">التراخيص الموقوفة</span>
            <ShieldAlert size={17} className={isLight ? 'text-rose-600' : 'text-rose-400'} />
          </div>
          <p
            className={`text-3xl font-black font-mono ${
              isLight ? 'text-rose-700' : 'text-rose-400'
            }`}
          >
            {loading ? '—' : stats.suspended}
          </p>
        </div>
      </div>

      {/* شريط التحكم وقائمة التراخيص */}
      <div className={`border rounded-3xl p-5 sm:p-6 space-y-5 ${surfaces.card}`}>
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
              placeholder="ابحث باسم النظام، التصنيف، أو المفتاح..."
              aria-label="بحث في التراخيص"
              className={`w-full border rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none ${surfaces.input}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `الكل (${stats.total})` },
              { id: 'active', label: `نشط (${stats.active})` },
              { id: 'suspended', label: `موقوف (${stats.suspended})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  statusFilter === pill.id
                    ? isLight
                      ? 'bg-cyan-600 text-white border-cyan-600'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : isLight
                    ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {pill.label}
              </button>
            ))}

            <div className="inline-flex items-center gap-1.5 mr-1">
              <SlidersHorizontal size={14} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="ترتيب التراخيص"
                className={`border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer ${surfaces.input}`}
              >
                <option value="newest">الأحدث إصداراً</option>
                <option value="oldest">الأقدم إصداراً</option>
                <option value="name">حسب الاسم</option>
              </select>
            </div>
          </div>
        </div>

        {licenses.length > 0 && (
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={includeFullInCsv}
              onChange={(e) => setIncludeFullInCsv(e.target.checked)}
              className="rounded accent-cyan-600"
            />
            تضمين المفاتيح الكاملة داخل ملف CSV عند التصدير (افتراضياً تكون مقنّعة للأمان)
          </label>
        )}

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
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`h-24 rounded-2xl border animate-pulse ${surfaces.subtle}`} />
            ))}
          </div>
        ) : filteredLicenses.length === 0 ? (
          <div className="space-y-6">
            <div className={`border border-dashed rounded-2xl p-10 text-center ${surfaces.subtle}`}>
              <Terminal size={28} className="mx-auto mb-3 text-slate-400" />
              <p className="text-sm font-bold text-slate-500 mb-1">
                {stats.total === 0
                  ? 'لا توجد تراخيص مرتبطة بحسابك حتى الآن.'
                  : 'لا توجد تراخيص مطابقة لعوامل البحث أو التصفية.'}
              </p>
              {stats.total === 0 && (
                <p className="text-xs text-slate-500">
                  تصفّح حلول B2B المتوفرة فعلياً على المنصة أدناه:
                </p>
              )}
            </div>

            {stats.total === 0 && systems.length > 0 && (
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] text-sm font-black mb-3 flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <Layers size={16} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  أنظمة B2B المتاحة حالياً في XERIV
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {systems.slice(0, 3).map((sys) => (
                    <Link
                      key={sys._id}
                      to="/systems"
                      className={`border rounded-2xl p-4 transition-all ${surfaces.subtle} ${
                        isLight ? 'hover:border-cyan-300' : 'hover:border-cyan-500/40'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-md inline-block mb-2 ${
                          isLight
                            ? 'bg-cyan-50 text-cyan-700'
                            : 'bg-cyan-500/15 text-cyan-300'
                        }`}
                      >
                        {sys.category}
                      </span>
                      <h4
                        className={`font-['Alexandria',sans-serif] text-sm font-black mb-1.5 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {sys.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {sys.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLicenses.map((lic) => {
              const uiId = lic._uiId || lic._id || lic.licenseKey;
              return (
                <LicenseCard
                  key={uiId}
                  license={lic}
                  isLight={isLight}
                  compact={false}
                  isRevealed={Boolean(revealedKeys[uiId])}
                  isCopied={copiedId === uiId}
                  isSupportCopied={copiedSupportId === uiId}
                  onToggleReveal={onToggleReveal}
                  onCopyKey={onCopyKey}
                  onCopySupport={onCopySupport}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LicensesTab;