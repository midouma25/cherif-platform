import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Activity,
  Clock,
  ArrowUpLeft,
  Zap,
  Sparkles,
  BookOpen,
  Loader2,
  Search,
  Radio,
  Cpu,
  Layers,
  Flame,
  Compass
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const RADAR_TICKER_ITEMS = [
  'AUTONOMOUS AGENTS // MULTI-MODEL ROUTING',
  'OFFLINE-FIRST LEDGERS // SUB-100MS SYNC',
  'QUANTITATIVE EXECUTION // LOW-LATENCY PIPELINES',
  'LOCAL LLM INFERENCE // SOVEREIGN INFRASTRUCTURE',
  'SYSTEM DESIGN // ZERO-DOWNTIME ARCHITECTURE'
];

const PulseSpotlightFallback = ({ category, isLight }) => (
  <div
    className={`relative w-full aspect-video rounded-2xl overflow-hidden border flex flex-col justify-between p-5 select-none ${
      isLight
        ? 'border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/70'
        : 'border-indigo-500/30 bg-gradient-to-br from-[#070C1B] via-[#050914] to-[#03060E]'
    }`}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(79,70,229,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.16) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
        backgroundSize: '28px 28px'
      }}
    />

    <div className="relative z-10 flex items-center justify-between" dir="ltr">
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-mono font-bold ${
          isLight
            ? 'bg-white/95 border-indigo-200 text-indigo-700 shadow-sm'
            : 'bg-slate-950/85 border-indigo-500/35 text-indigo-300'
        }`}
      >
        <Radio size={12} className={`animate-pulse ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
        XERIV PULSE // LEAD BRIEF
      </span>
      <span
        className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border ${
          isLight
            ? 'text-slate-600 bg-white/90 border-slate-200'
            : 'text-slate-400 bg-slate-950/75 border-white/10'
        }`}
      >
        PULSE_FEATURED
      </span>
    </div>

    <div className="relative z-10 my-auto flex flex-col items-center text-center space-y-2.5 max-w-sm mx-auto">
      <div
        className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
          isLight
            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
            : 'bg-indigo-500/15 border-indigo-400/35 text-cyan-300 shadow-[0_0_25px_rgba(99,102,241,0.25)]'
        }`}
      >
        <Cpu size={24} strokeWidth={1.6} />
      </div>
      <p
        className={`text-[11px] font-mono uppercase tracking-widest font-bold ${
          isLight ? 'text-cyan-700' : 'text-cyan-400'
        }`}
      >
        {category || 'SILICON VALLEY ARCHITECTURE BRIEF'}
      </p>
      <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
        نافذة العرض التحليلي للمقال الرئيسي
      </p>
    </div>

    <div
      className={`relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t pt-2.5 ${
        isLight ? 'border-slate-200' : 'border-white/[0.06]'
      }`}
      dir="ltr"
    >
      <span>CDN: CLOUDINARY_STREAM</span>
      <span className={`font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
        ● LIVE RADAR
      </span>
    </div>
  </div>
);

const estimateReadMinutes = (article) => {
  const sectionsLen = Array.isArray(article?.sections) ? article.sections.length : 0;
  if (sectionsLen > 0) return Math.max(4, sectionsLen * 2);
  const textLen = (article?.articleExcerpt || '').length;
  return textLen > 180 ? 7 : 5;
};

const Pulse = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest`);
        if (isMounted && res.data?.success) {
          const pureArticles = (res.data.data || []).filter(
            (item) =>
              item.contentType !== 'crash_course' &&
              item.contentType !== 'deck' &&
              item.studioType !== 'business_saas' &&
              item.studioType !== 'roadmap_steps'
          );
          setArticles(pureArticles);
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchArticles();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    articles.forEach((a) => {
      if (a.category && typeof a.category === 'string') {
        set.add(a.category.trim());
      }
    });
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === 'ALL' || (a.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      return [a.articleTitle, a.articleExcerpt, a.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [articles, searchQuery, selectedCategory]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const leadArticle = filteredArticles[0] || articles[0];
  const feedArticles = useMemo(() => {
    if (!leadArticle) return filteredArticles;
    return filteredArticles.filter((item) => item._id !== leadArticle._id);
  }, [filteredArticles, leadArticle]);

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. الواجهة التحريرية الحية (Clean Editorial Radar Hero)               */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full overflow-hidden pt-24 pb-16 border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
      >
        {/* الفيديو الخلفي الديناميكي بوضوح كامل دون أي ضباب أبيض في الوضع المضيء */}
        <XerivDynamicSlot
          slotId="pulse_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط (محذوفة تماماً في الوضع المضيء) */}
        {!isLight && (
          <>
            <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/88 via-[#030712]/40 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        {/* شريط الرادار الحي العلوي */}
        <div
          className={`relative z-10 border-y backdrop-blur-xl py-2.5 px-6 mb-10 ${
            isLight
              ? 'border-slate-200/90 bg-white/85'
              : 'border-indigo-400/25 bg-[#030712]/65'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div
              className={`flex items-center gap-2 text-xs font-mono font-bold shrink-0 ${
                isLight ? 'text-indigo-700' : 'text-indigo-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full animate-ping ${
                  isLight ? 'bg-indigo-600' : 'bg-indigo-400'
                }`}
              />
              <span>PULSE RADAR // LIVE</span>
            </div>
            <div
              className={`flex items-center gap-6 text-[11px] font-mono shrink-0 ${
                isLight ? 'text-slate-700' : 'text-slate-200/90'
              }`}
              dir="ltr"
            >
              {RADAR_TICKER_ITEMS.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2">
                  <span className={isLight ? 'text-indigo-600' : 'text-indigo-400'}>◆</span>
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* التخطيط التحريري المزدوج */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة) */}
          <div
            className={`lg:col-span-6 space-y-6 text-right transition-all ${
              isLight
                ? 'bg-white/82 backdrop-blur-2xl border border-white/95 ring-1 ring-inset ring-white rounded-[2rem] p-6 sm:p-8 shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                : ''
            }`}
          >
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl ${
                isLight
                  ? 'bg-indigo-50/90 border-indigo-200 text-indigo-800 shadow-sm'
                  : 'bg-[#030712]/65 border-indigo-400/40 text-indigo-300'
              }`}
            >
              <Activity size={14} className={isLight ? 'text-indigo-700' : 'text-indigo-400'} />
              <span>XERIV PULSE // TECHNICAL INTELLIGENCE</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
            >
              نحلل هندسة الأنظمة المعقدة
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-indigo-800 to-cyan-700'
                    : 'from-white via-indigo-200 to-cyan-300'
                }`}
              >
                ونرصد تحوّلات الذكاء قبل انتشارها
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg leading-[1.8] ${
                isLight
                  ? 'text-slate-700 font-medium'
                  : 'text-slate-200/95 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
            >
              مرصد تقني للمهندسين وصنّاع القرار: تشريح معماري لبنى الحوسبة الحديثة، وكلاء الذكاء الاصطناعي، وخوارزميات الأداء العالي
            </p>

            {/* مربع البحث المدمج */}
            <div className="relative max-w-xl pt-1">
              <Search
                size={17}
                className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                  isLight ? 'text-indigo-700' : 'text-indigo-300'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الأبحاث والتحليلات المعمارية..."
                className={`w-full rounded-2xl pr-12 pl-4 py-3.5 text-sm outline-none backdrop-blur-xl transition-all border ${
                  isLight
                    ? 'bg-white/95 border-slate-300 focus:border-indigo-600 text-slate-950 placeholder:text-slate-500 shadow-sm'
                    : 'bg-[#030712]/70 border-indigo-400/35 focus:border-indigo-400 text-white placeholder:text-slate-400 shadow-[0_10px_35px_rgba(0,0,0,0.45)]'
                }`}
              />
            </div>

            {/* أزرار التصنيفات */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer backdrop-blur-xl ${
                      selectedCategory === cat
                        ? isLight
                          ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                          : 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                        : isLight
                          ? 'bg-white/95 text-slate-700 border-slate-300 hover:border-indigo-500 hover:text-slate-950'
                          : 'bg-[#030712]/65 text-slate-200 border-white/15 hover:border-indigo-400/50 hover:text-white'
                    }`}
                  >
                    {cat === 'ALL' ? `جميع الإصدارات (${articles.length})` : cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* العمود الأيسر (6 أعمدة): بطاقة التحليل الرئيسي */}
          <div className="lg:col-span-6">
            {loading ? (
              <div
                className={`h-[400px] rounded-3xl backdrop-blur-2xl border flex flex-col items-center justify-center gap-3 ${
                  isLight
                    ? 'bg-white/88 border-white/95 ring-1 ring-inset ring-white text-indigo-700 shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                    : 'bg-[#050A15]/68 border-indigo-400/30 text-indigo-300'
                }`}
              >
                <Loader2 size={36} className="animate-spin" />
                <span className="text-xs font-mono">SYNCING_LEAD_DISPATCH...</span>
              </div>
            ) : leadArticle ? (
              <article
                className={`backdrop-blur-2xl border rounded-3xl p-6 transition-all relative overflow-hidden group ${
                  isLight
                    ? 'bg-white/88 border-white/95 ring-1 ring-inset ring-white hover:border-indigo-400 shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                    : 'bg-[#050A15]/68 border-indigo-400/35 hover:border-indigo-300/70 shadow-[0_25px_70px_rgba(0,0,0,0.75)]'
                }`}
              >
                <div
                  className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                    isLight ? 'via-indigo-600' : 'via-indigo-400'
                  } to-transparent`}
                />

                <div className="flex items-center justify-between gap-3 mb-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-xl border ${
                      isLight
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                        : 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35'
                    }`}
                  >
                    <Flame size={13} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                    <span>التحليل الرئيسي</span>
                  </span>
                  <span
                    className={`text-[11px] font-mono flex items-center gap-1.5 ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    <Clock size={12} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                    {estimateReadMinutes(leadArticle)} دقائق قراءة
                  </span>
                </div>

                <XerivDynamicSlot
                  slotId="pulse_featured"
                  variant="showcase"
                  className="w-full aspect-video mb-5"
                  fallback={<PulseSpotlightFallback category={leadArticle.category} isLight={isLight} />}
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={`font-bold ${isLight ? 'text-cyan-700' : 'text-cyan-300'}`}>
                      {leadArticle.category || 'XERIV Exclusive'}
                    </span>
                    <span className="text-slate-500">{formatDate(leadArticle.createdAt)}</span>
                  </div>

                  <Link to={`/article/${leadArticle._id}`} className="block">
                    <h2
                      className={`heading-xeriv text-lg sm:text-xl font-bold transition-colors leading-snug line-clamp-2 ${
                        isLight
                          ? 'text-slate-950 group-hover:text-indigo-700'
                          : 'text-white group-hover:text-indigo-200'
                      }`}
                    >
                      {leadArticle.articleTitle}
                    </h2>
                  </Link>

                  <p
                    className={`text-xs sm:text-sm line-clamp-2 leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-300/90'
                    }`}
                  >
                    {leadArticle.articleExcerpt}
                  </p>

                  <div
                    className={`pt-3 border-t flex items-center justify-between ${
                      isLight ? 'border-slate-200' : 'border-white/10'
                    }`}
                  >
                    <span className="text-[11px] text-slate-500 font-mono">
                      BY XERIV RESEARCH LAB
                    </span>
                    <Link
                      to={`/article/${leadArticle._id}`}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                        isLight
                          ? 'bg-slate-950 hover:bg-indigo-700 text-white'
                          : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.35)]'
                      }`}
                    >
                      <span>اقرأ التحليل</span>
                      <ArrowUpLeft size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ) : (
              <div
                className={`rounded-3xl backdrop-blur-2xl border p-10 text-center space-y-2 ${
                  isLight
                    ? 'bg-white/88 border-white/95 ring-1 ring-inset ring-white shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                    : 'bg-[#050A15]/68 border-white/15'
                }`}
              >
                <Activity
                  size={36}
                  className={`mx-auto ${isLight ? 'text-indigo-700' : 'text-indigo-400/70'}`}
                />
                <p className={`text-sm font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  المرصد جاهز لاستقبال أول إصدار
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. أرشيف المرصد والقائمة الجانبية                                     */}
      {/* ===================================================================== */}
      <div className="w-full max-w-7xl mx-auto px-6 py-16 space-y-12 relative z-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-60 rounded-3xl border animate-pulse ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                }`}
              />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div
            className={`border rounded-3xl p-16 text-center space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <Activity
              size={42}
              className={`mx-auto ${isLight ? 'text-indigo-600/60' : 'text-indigo-400/50'}`}
            />
            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
              لا توجد مقالات مطابقة لبحثك
            </h3>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              جرّب تغيير كلمة البحث أو اختيار تصنيف آخر.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الرئيسية للتحليلات (8 أعمدة) */}
            <div className="lg:col-span-8 space-y-5">
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  isLight ? 'border-slate-200' : 'border-white/[0.08]'
                }`}
              >
                <h2
                  className={`heading-xeriv text-lg sm:text-xl font-bold flex items-center gap-2.5 ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  <Layers size={20} className={isLight ? 'text-indigo-700' : 'text-indigo-400'} />
                  <span>أحدث الأبحاث والتفكيكات المعمارية</span>
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  {feedArticles.length} ARCHIVED BRIEFS
                </span>
              </div>

              {feedArticles.length === 0 ? (
                <div
                  className={`border rounded-3xl p-10 text-center text-sm ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-600'
                      : 'bg-[#080E1C] border-white/[0.07] text-slate-400'
                  }`}
                >
                  يُعرض المقال الوحيد المتطابق في نافذة التحليل الرئيسي أعلاه.
                </div>
              ) : (
                <div className="space-y-4">
                  {feedArticles.map((article, idx) => (
                    <Link
                      key={article._id}
                      to={`/article/${article._id}`}
                      className={`group block border rounded-3xl p-6 sm:p-7 transition-all ${
                        isLight
                          ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_6px_25px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.1)]'
                          : 'bg-[#080E1C] border-white/[0.07] hover:border-indigo-500/45 hover:bg-[#0A1122] hover:shadow-[0_15px_45px_rgba(99,102,241,0.1)]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-3 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono text-[11px] font-bold text-slate-500">
                              #{String(idx + 2).padStart(2, '0')}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg border font-bold text-[11px] ${
                                isLight
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                              }`}
                            >
                              {article.category || 'Engineering'}
                            </span>
                            <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                              <Clock size={12} /> {formatDate(article.createdAt)}
                            </span>
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                isLight ? 'text-cyan-700' : 'text-cyan-400/80'
                              }`}
                            >
                              • {estimateReadMinutes(article)} د قراءة
                            </span>
                          </div>

                          <h3
                            className={`heading-xeriv text-lg font-bold transition-colors leading-snug ${
                              isLight
                                ? 'text-slate-950 group-hover:text-indigo-700'
                                : 'text-white group-hover:text-indigo-300'
                            }`}
                          >
                            {article.articleTitle}
                          </h3>

                          <p
                            className={`text-xs sm:text-sm leading-relaxed line-clamp-2 ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {article.articleExcerpt}
                          </p>
                        </div>

                        <div
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all self-end sm:self-center ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 group-hover:bg-indigo-600 group-hover:border-indigo-600 text-slate-500 group-hover:text-white'
                              : 'bg-slate-950 border-slate-800 group-hover:bg-indigo-500 group-hover:border-indigo-400 text-slate-400 group-hover:text-white'
                          }`}
                        >
                          <ArrowUpLeft size={19} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* العمود الجانبي (4 أعمدة) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div
                className={`border rounded-3xl p-6 space-y-4 ${
                  isLight
                    ? 'bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/60 border-indigo-200 shadow-sm'
                    : 'bg-gradient-to-br from-indigo-950/50 via-[#080E1C] to-[#050A15] border-indigo-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  <Zap size={14} />
                  <span>WEEKLY DISPATCH</span>
                </div>
                <h3
                  className={`heading-xeriv text-base font-bold leading-snug ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  احصل على ملخصات الهندسة والذكاء الاصطناعي في بريدك
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  نشرة أسبوعية مركّزة للمؤسسين والمهندسين تحتوي على مخططات معمارية وأدوات مختبرة.
                </p>
                <Link
                  to="/auth"
                  className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    isLight
                      ? 'bg-slate-950 hover:bg-indigo-700 text-white'
                      : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.3)]'
                  }`}
                >
                  <Sparkles size={15} />
                  <span>انضم لقائمة المهندسين مجاناً</span>
                </Link>
              </div>

              <div
                className={`border rounded-3xl p-6 space-y-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.08]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 text-xs font-bold ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  <Compass size={16} />
                  <span>هل تريد تطبيق ما تقرأه عملياً؟</span>
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  انتقل من القراءة إلى بناء مشاريع كاملة بالأكواد الجاهزة داخل مختبر{' '}
                  <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>XERIV Forge</strong>.
                </p>
                <Link
                  to="/forge"
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isLight ? 'text-amber-700 hover:text-amber-900' : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  <BookOpen size={14} />
                  <span>افتح الكراش كورسات التطبيقية</span>
                  <ArrowUpLeft size={14} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pulse;