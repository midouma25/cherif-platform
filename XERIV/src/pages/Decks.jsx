import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GalleryHorizontalEnd,
  ArrowLeft,
  ArrowUpLeft,
  Layers,
  Search,
  Crosshair,
  GraduationCap,
  CheckCircle2,
  Target,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

const FALLBACK_KEYNOTE_SLIDES = [
  {
    step: '01 / FOUNDATION',
    tag: 'ZERO-TO-HERO',
    title: 'تفكيك المشكلة وضبط بيئة العمل الإنتاجية',
    summary: 'تجهيز الهيكل النظيف للمشروع، المتغيرات البيئية، وقواعد البيانات بدون تعقيد نظري زائد.',
    metric: '15 دقيقة للإعداد الكامل'
  },
  {
    step: '02 / ARCHITECTURE',
    tag: 'BLUEPRINT',
    title: 'هندسة التدفق والمنطق الأساسي للنظام',
    summary: 'بناء الطبقات البرمجية وربط واجهات الـ API مع معالجة الحالات الحدية والأخطاء.',
    metric: 'كود معياري قابل للتوسع'
  },
  {
    step: '03 / EXECUTION',
    tag: 'HANDS-ON LAB',
    title: 'التطبيق العملي واختبار السيناريوهات الحقيقية',
    summary: 'تنفيذ الوحدات خطوة بخطوة مع قوالب جاهزة للنسخ والتحقق الميداني من النتائج.',
    metric: '100% تطبيق عملي'
  },
  {
    step: '04 / DEPLOYMENT',
    tag: 'PRODUCTION',
    title: 'النشر النهائي وتحقيق النتيجة الموعودة',
    summary: 'إطلاق المشروع في بيئة الإنتاج مع قائمة فحص الجودة والأداء النهائية.',
    metric: 'جاهز للاستخدام الفعلي'
  }
];

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const getSavedCourseProgress = (deckId, totalModules) => {
  if (!deckId || !totalModules) return 0;
  try {
    const raw = localStorage.getItem(`xeriv_course_progress_${deckId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const doneCount = Array.isArray(parsed.completedModules) ? parsed.completedModules.length : 0;
    return Math.min(100, Math.round((doneCount / totalModules) * 100));
  } catch {
    return 0;
  }
};

const DeckCoverFallback = ({ title, slideTitle, isCourse, isLight }) => (
  <div
    className={`relative w-full h-full p-6 pt-16 pb-16 flex flex-col justify-between overflow-hidden select-none ${
      isLight
        ? 'bg-gradient-to-br from-slate-100 via-white to-emerald-50/70'
        : 'bg-gradient-to-br from-[#081020] via-[#050913] to-[#020408]'
    }`}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(5,150,105,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.16) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.16) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div
      className={`absolute -bottom-16 -left-16 w-56 h-56 rounded-full blur-[70px] pointer-events-none ${
        isLight ? 'bg-emerald-500/10' : 'bg-emerald-500/15'
      }`}
    />

    <div className="relative z-10 my-auto space-y-4">
      <div
        className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
          isLight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm'
            : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.2)]'
        }`}
      >
        {isCourse ? <GraduationCap size={24} /> : <Crosshair size={22} />}
      </div>

      <h3
        className={`text-lg sm:text-xl font-bold leading-snug line-clamp-4 ${
          isLight ? 'text-slate-950' : 'text-white'
        }`}
      >
        {(slideTitle || title || 'كورس تطبيقي من الصفر').replace(/\*/g, '')}
      </h3>

      <div className="flex items-center gap-2">
        <div
          className={`w-12 h-1 bg-gradient-to-l rounded-full ${
            isLight ? 'from-emerald-600 to-cyan-600' : 'from-emerald-400 to-cyan-400'
          }`}
        />
        <span
          className={`text-[10px] font-mono uppercase font-bold ${
            isLight ? 'text-emerald-700' : 'text-emerald-400/80'
          }`}
          dir="ltr"
        >
          {isCourse ? 'ZERO-TO-HERO LAB' : 'VISUAL PLAYBOOK'}
        </span>
      </div>
    </div>

    <div
      className={`relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t pt-3 ${
        isLight ? 'border-slate-200' : 'border-white/[0.06]'
      }`}
      dir="ltr"
    >
      <span>XERIV // ACADEMY</span>
      <span>4:5 COVER</span>
    </div>
  </div>
);

const Decks = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [imgErrors, setImgErrors] = useState({});
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  useEffect(() => {
    let isMounted = true;
    axios
      .get(`${API_BASE}/api/decks`)
      .then((res) => {
        if (isMounted && res.data?.success) {
          setDecks(res.data.data || []);
        }
      })
      .catch((err) => console.error('❌ خطأ في جلب الكورسات والأدلة:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const learnerStats = useMemo(() => {
    let startedCount = 0;
    let totalPct = 0;
    let resumeDeck = null;

    decks.forEach((deck) => {
      const deckId = deck._id || deck.id || deck.slug;
      const courseObj =
        deck.course || (Array.isArray(deck.blueprint?.modules) ? deck.blueprint : null);
      const modulesCount = Array.isArray(courseObj?.modules) ? courseObj.modules.length : 0;
      if (modulesCount > 0) {
        const pct = getSavedCourseProgress(deckId, modulesCount);
        if (pct > 0) {
          startedCount += 1;
          totalPct += pct;
          if (!resumeDeck && pct < 100) {
            resumeDeck = {
              id: deckId,
              title: (
                courseObj?.hero?.title ||
                deck.title ||
                deck.articleTitle ||
                'مسار تطبيقي'
              ).replace(/\*/g, ''),
              pct
            };
          }
        }
      }
    });

    return {
      startedCount,
      avgProgress: startedCount > 0 ? Math.round(totalPct / startedCount) : 0,
      resumeDeck
    };
  }, [decks]);

  const keynoteSlides = useMemo(() => {
    const coursesWithModules = decks.filter((d) => {
      const c = d.course || d.blueprint;
      return Array.isArray(c?.modules) && c.modules.length > 0;
    });

    if (coursesWithModules.length > 0) {
      return coursesWithModules.slice(0, 4).map((deck, idx) => {
        const c = deck.course || deck.blueprint;
        const deckId = deck._id || deck.id || deck.slug;
        const title = (
          c?.hero?.title ||
          deck.title ||
          deck.articleTitle ||
          'مسار تطبيقي'
        ).replace(/\*/g, '');
        const summary = (
          c?.hero?.subtitle ||
          deck.excerpt ||
          deck.articleExcerpt ||
          'مسار عملي متدرج من الصفر للإطلاق الفعلي'
        ).replace(/\*/g, '');

        return {
          id: deckId,
          step: `TRACK 0${idx + 1} // ${c.modules.length} MODULES`,
          tag: deck.category || 'ZERO-TO-HERO',
          title,
          summary,
          metric: c?.hero?.targetOutcome || 'تطبيق عملي خطوة بخطوة'
        };
      });
    }

    return FALLBACK_KEYNOTE_SLIDES;
  }, [decks]);

  const categories = useMemo(() => {
    const set = new Set();
    decks.forEach((d) => {
      if (d.category && typeof d.category === 'string') set.add(d.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [decks]);

  const filteredDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decks.filter((deck) => {
      const isCourse = Boolean(
        (deck.course && Array.isArray(deck.course.modules) && deck.course.modules.length > 0) ||
          (deck.blueprint && Array.isArray(deck.blueprint.modules) && deck.blueprint.modules.length > 0)
      );

      if (formatFilter === 'COURSE' && !isCourse) return false;
      if (formatFilter === 'DECK' && isCourse) return false;

      const matchesCat =
        selectedCategory === 'ALL' || (deck.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        deck.title,
        deck.articleTitle,
        deck.topic,
        deck.triggerKeyword,
        deck.targetOutcome,
        deck.excerpt,
        deck.articleExcerpt,
        deck.category
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [decks, searchQuery, formatFilter, selectedCategory]);

  const safeCardIdx = activeCardIdx % keynoteSlides.length;

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. استوديو الكورسات التطبيقية (Clean Keynote Stack + Learner HUD)     */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 border-b ${
          isLight ? 'border-slate-200' : 'border-white/[0.07]'
        }`}
      >
        {/* الفيديو الخلفي الحي بوضوح كامل في كلا الوضعين */}
        <XerivDynamicSlot
          slotId="decks_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-95 contrast-[1.06] saturate-[1.1]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
          fallback={
            <video
              autoPlay
              loop
              muted
              playsInline
              className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                isLight ? 'opacity-95' : 'opacity-80'
              }`}
            >
              <source src="" type="video/mp4" />
            </video>
          }
        />

        {/* أقنعة حواف موجهة تترك الفيديو مشرقاً وواضحاً */}
        <div
          className={`absolute inset-0 bg-gradient-to-l pointer-events-none ${
            isLight
              ? 'from-[#F8FAFC]/88 via-[#F8FAFC]/40 to-transparent'
              : 'from-[#030712]/88 via-[#030712]/40 to-transparent'
          }`}
        />
        <div
          className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b pointer-events-none ${
            isLight ? 'from-[#F8FAFC]/85 to-transparent' : 'from-[#030712]/80 to-transparent'
          }`}
        />
        <div
          className={`absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t pointer-events-none ${
            isLight
              ? 'from-[#F8FAFC] via-[#F8FAFC]/70 to-transparent'
              : 'from-[#030712] via-[#030712]/65 to-transparent'
          }`}
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة): رسالة تجارية مختصرة + شريط التقدم الشخصي */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl ${
                isLight
                  ? 'bg-white/90 border-slate-300 text-emerald-800 shadow-sm'
                  : 'bg-[#030712]/65 border-emerald-400/40 text-emerald-300'
              }`}
            >
              <GalleryHorizontalEnd
                size={14}
                className={isLight ? 'text-emerald-700' : 'text-emerald-400'}
              />
              <span>XERIV DECKS // EXECUTION PLAYBOOKS</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
            >
              احترف التنفيذ التقني من الصفر
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-emerald-700 to-cyan-700'
                    : 'from-white via-emerald-200 to-cyan-300'
                }`}
              >
                عبر وحدات تطبيقية مركّزة دون تشتيت
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg leading-[1.8] ${
                isLight
                  ? 'text-slate-800 font-medium bg-white/75 backdrop-blur-md p-4 rounded-2xl border border-white/90 shadow-sm'
                  : 'text-slate-200/95 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
            >
              مسارات تدريبية تفاعلية تنقلك من الفكرة إلى التنفيذ الفعلي خطوة بخطوة بالأكواد الجاهزة والتتبع التلقائي لتقدّمك
            </p>

            {/* بطاقة التقدم الشخصي الحية */}
            <div
              className={`backdrop-blur-2xl border rounded-2xl p-4 sm:p-5 space-y-3 transition-all ${
                isLight
                  ? 'bg-white/88 border-slate-200/90 shadow-[0_14px_35px_rgba(15,23,42,0.08)]'
                  : 'bg-[#050A15]/68 border-emerald-400/35 shadow-[0_18px_45px_rgba(0,0,0,0.55)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`font-bold flex items-center gap-1.5 ${
                    isLight ? 'text-emerald-800' : 'text-emerald-300'
                  }`}
                >
                  <Sparkles size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                  <span>حالة تقدمك الشخصي</span>
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    isLight ? 'text-slate-600 font-semibold' : 'text-slate-300'
                  }`}
                >
                  {learnerStats.startedCount > 0
                    ? `${learnerStats.startedCount} مسارات نشطة • متوسط ${learnerStats.avgProgress}%`
                    : `${decks.length} مسار ودليل جاهز للبدء`}
                </span>
              </div>

              {learnerStats.resumeDeck ? (
                <div
                  className={`flex items-center justify-between gap-3 pt-2 border-t ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-300'}`}>
                      استكمال من حيث توقفت:
                    </p>
                    <p
                      className={`text-xs font-bold truncate ${
                        isLight ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {learnerStats.resumeDeck.title} ({learnerStats.resumeDeck.pct}%)
                    </p>
                  </div>
                  <Link
                    to={`/decks/${learnerStats.resumeDeck.id}`}
                    className={`px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-all ${
                      isLight
                        ? 'bg-slate-950 hover:bg-emerald-700 text-white'
                        : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.3)]'
                    }`}
                  >
                    <Play size={13} />
                    <span>استكمل الآن</span>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('COURSE');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      isLight
                        ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-sm'
                        : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.35)]'
                    }`}
                  >
                    <GraduationCap size={15} />
                    <span>ابدأ أول كورس تطبيقي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('DECK');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-5 py-2.5 rounded-xl border font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      isLight
                        ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-[#030712]/70 hover:bg-[#081022]/90 border-white/20 text-slate-100'
                    }`}
                  >
                    <Layers size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                    <span>تصفح الأدلة البصرية</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): رزمة الشرائح ثلاثية الأبعاد التفاعلية */}
          <div className="lg:col-span-6">
            <div className="relative pt-6 pb-2">
              {/* البطاقات الخلفية المتراصة لإعطاء عمق 3D */}
              <div
                className={`mx-auto w-[88%] h-12 rounded-t-3xl border backdrop-blur-md -mb-8 transition-all ${
                  isLight
                    ? 'bg-emerald-100/70 border-emerald-200'
                    : 'bg-emerald-400/15 border-emerald-400/30'
                }`}
              />
              <div
                className={`mx-auto w-[94%] h-12 rounded-t-3xl border backdrop-blur-md -mb-8 transition-all ${
                  isLight
                    ? 'bg-white/75 border-slate-200'
                    : 'bg-[#081326]/70 border-emerald-400/35'
                }`}
              />

              {/* البطاقة الأمامية النشطة */}
              <div
                className={`relative z-10 backdrop-blur-2xl border rounded-3xl p-6 sm:p-8 space-y-5 transition-all ${
                  isLight
                    ? 'bg-white/90 border-slate-200/90 shadow-[0_20px_55px_rgba(15,23,42,0.1)]'
                    : 'bg-[#050A15]/68 border-emerald-400/40 shadow-[0_25px_75px_rgba(0,0,0,0.75)]'
                }`}
              >
                <div
                  className={`flex items-center justify-between border-b pb-3.5 ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      isLight ? 'text-emerald-700' : 'text-emerald-300'
                    }`}
                    dir="ltr"
                  >
                    {keynoteSlides[safeCardIdx].step}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border ${
                      isLight
                        ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                        : 'text-cyan-200 bg-cyan-950/60 border-cyan-400/35'
                    }`}
                  >
                    {keynoteSlides[safeCardIdx].tag}
                  </span>
                </div>

                <div className="space-y-3 min-h-[140px] flex flex-col justify-center">
                  <h2
                    className={`heading-xeriv text-lg sm:text-xl font-bold leading-snug ${
                      isLight ? 'text-slate-950' : 'text-white'
                    }`}
                  >
                    {keynoteSlides[safeCardIdx].title}
                  </h2>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-200/90'
                    }`}
                  >
                    {keynoteSlides[safeCardIdx].summary}
                  </p>
                </div>

                <div
                  className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
                    isLight
                      ? 'bg-emerald-50/80 border-emerald-200'
                      : 'bg-emerald-950/45 border-emerald-400/30'
                  }`}
                >
                  <span
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      isLight ? 'text-emerald-900' : 'text-emerald-200'
                    }`}
                  >
                    <Target
                      size={15}
                      className={`shrink-0 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                    />
                    <span className="line-clamp-1">{keynoteSlides[safeCardIdx].metric}</span>
                  </span>
                  {keynoteSlides[safeCardIdx].id && (
                    <Link
                      to={`/decks/${keynoteSlides[safeCardIdx].id}`}
                      className={`text-[11px] font-bold px-3 py-1 rounded-lg border shrink-0 transition-colors ${
                        isLight
                          ? 'text-white bg-slate-950 hover:bg-emerald-700 border-slate-950'
                          : 'text-white bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400/45'
                      }`}
                    >
                      افتح المسار ←
                    </Link>
                  )}
                </div>

                {/* أزرار التنقل بين شرائح الرزمة */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {keynoteSlides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveCardIdx(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          safeCardIdx === idx
                            ? isLight
                              ? 'w-7 bg-emerald-600'
                              : 'w-7 bg-emerald-400'
                            : isLight
                              ? 'w-2 bg-slate-300 hover:bg-slate-400'
                              : 'w-2 bg-slate-500/70 hover:bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCardIdx(
                          (prev) => (prev - 1 + keynoteSlides.length) % keynoteSlides.length
                        )
                      }
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 hover:border-emerald-600 text-slate-700'
                          : 'bg-[#030712]/70 border-white/15 hover:border-emerald-400/60 text-slate-200'
                      }`}
                    >
                      <ChevronRight size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCardIdx((prev) => (prev + 1) % keynoteSlides.length)
                      }
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 hover:border-emerald-600 text-slate-700'
                          : 'bg-[#030712]/70 border-white/15 hover:border-emerald-400/60 text-slate-200'
                      }`}
                    >
                      <ChevronLeft size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. فهرس الكورسات والأدلة البصرية                                     */}
      {/* ===================================================================== */}
      <div
        id="decks-catalog"
        className="max-w-7xl mx-auto px-6 lg:px-12 py-20 space-y-10 relative z-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className={`flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            {[
              { id: 'ALL', label: `الكل (${decks.length})` },
              { id: 'COURSE', label: '🎓 كورسات تطبيقية' },
              { id: 'DECK', label: '🎴 أدلة بصرية' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFormatFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  formatFilter === tab.id
                    ? isLight
                      ? 'bg-slate-950 text-white'
                      : 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-950'
                      : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو الكلمة المفتاحية..."
              className={`w-full border rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm outline-none transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 focus:border-emerald-600 text-slate-950 placeholder:text-slate-400 shadow-sm'
                  : 'bg-[#080E1C] border-slate-800 focus:border-emerald-400/60 text-white placeholder:text-slate-500'
              }`}
            />
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? isLight
                      ? 'bg-cyan-50 text-cyan-800 border-cyan-300'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                    : isLight
                      ? 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-950'
                      : 'bg-[#080E1C] text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'كل التصنيفات' : cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-[460px] rounded-3xl border animate-pulse ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                }`}
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div
            className={`text-center py-20 border rounded-3xl space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <GalleryHorizontalEnd
              size={42}
              className={`mx-auto ${isLight ? 'text-slate-400' : 'text-slate-600'}`}
            />
            <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {decks.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة بعد'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDecks.map((deck) => {
              const deckIdentifier = deck._id || deck.id || deck.slug;
              const courseObj =
                deck.course || (Array.isArray(deck.blueprint?.modules) ? deck.blueprint : null);
              const isCourse = Boolean(
                courseObj && Array.isArray(courseObj.modules) && courseObj.modules.length > 0
              );
              const modulesCount = isCourse ? courseObj.modules.length : 0;

              const displayTitle = (
                (isCourse ? courseObj.hero?.title : null) ||
                deck.title ||
                deck.articleTitle ||
                deck.topic ||
                'مسار تطبيقي'
              ).replace(/\*/g, '');

              const displayExcerpt = (
                (isCourse ? courseObj.hero?.subtitle : null) ||
                deck.excerpt ||
                deck.articleExcerpt ||
                deck.caption ||
                ''
              ).replace(/\*/g, '');

              const targetOutcome =
                (isCourse ? courseObj.hero?.targetOutcome : null) || deck.targetOutcome || '';

              const slideCount = Math.max(
                modulesCount,
                Array.isArray(deck.images) ? deck.images.length : 0,
                Array.isArray(deck.slides) ? deck.slides.length : 0
              );

              const candidateCovers = [
                deck.coverImage,
                courseObj?.hero?.coverImage,
                ...(Array.isArray(deck.images) ? deck.images : [])
              ]
                .map(resolveMediaUrl)
                .filter(Boolean);

              const coverImg = candidateCovers.find((url) => !imgErrors[url]) || '';
              const hasValidCover = Boolean(coverImg);

              const rawDate = deck.publishedAt || deck.createdAt;
              const formattedDate = rawDate
                ? new Date(rawDate).toLocaleDateString('ar-DZ')
                : '';

              const progressPct = isCourse
                ? getSavedCourseProgress(deck._id || deckIdentifier, modulesCount)
                : 0;

              return (
                <Link
                  key={deckIdentifier}
                  to={`/decks/${deckIdentifier}`}
                  className={`group border rounded-3xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-emerald-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_45px_rgba(5,150,105,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-emerald-400/50 shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)]'
                  }`}
                >
                  <div
                    className={`relative aspect-[4/5] w-full overflow-hidden ${
                      isLight ? 'bg-slate-100' : 'bg-[#04070F]'
                    }`}
                  >
                    {hasValidCover ? (
                      <img
                        src={coverImg}
                        alt={displayTitle}
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [coverImg]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <DeckCoverFallback
                        title={displayTitle}
                        slideTitle={
                          isCourse ? courseObj.modules?.[0]?.title : deck.slides?.[0]?.title
                        }
                        isCourse={isCourse}
                        isLight={isLight}
                      />
                    )}

                    <div
                      className={`absolute top-3 right-3 backdrop-blur-md border text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                        isLight
                          ? 'bg-white/95 border-slate-200 text-emerald-800 shadow-sm'
                          : 'bg-slate-950/90 border-white/15 text-emerald-300'
                      }`}
                    >
                      {isCourse ? (
                        <>
                          <GraduationCap size={14} /> {modulesCount} وحدات تطبيقية
                        </>
                      ) : (
                        <>
                          <Layers size={13} /> {slideCount} شرائح
                        </>
                      )}
                    </div>

                    {deck.triggerKeyword && (
                      <div
                        className={`absolute top-3 left-3 backdrop-blur-md border text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          isLight
                            ? 'bg-amber-50/95 border-amber-200 text-amber-800 shadow-sm'
                            : 'bg-amber-950/90 border-amber-500/40 text-amber-300'
                        }`}
                      >
                        💬 "{deck.triggerKeyword}"
                      </div>
                    )}

                    {progressPct > 0 && (
                      <div
                        className={`absolute bottom-3 inset-x-3 backdrop-blur-md border rounded-xl p-2.5 space-y-1.5 ${
                          isLight
                            ? 'bg-white/95 border-emerald-200 shadow-sm'
                            : 'bg-slate-950/90 border-emerald-500/40'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between text-[10px] font-bold ${
                            isLight ? 'text-emerald-800' : 'text-emerald-300'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={11} /> تقدمك المحفوظ
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div
                          className={`w-full h-1.5 rounded-full overflow-hidden ${
                            isLight ? 'bg-slate-200' : 'bg-slate-800'
                          }`}
                        >
                          <div
                            className={`h-full bg-gradient-to-l ${
                              isLight ? 'from-emerald-600 to-cyan-600' : 'from-emerald-400 to-cyan-400'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2
                        className={`heading-xeriv text-lg font-bold transition-colors line-clamp-2 ${
                          isLight
                            ? 'text-slate-950 group-hover:text-emerald-700'
                            : 'text-white group-hover:text-emerald-300'
                        }`}
                      >
                        {displayTitle}
                      </h2>
                      <p
                        className={`text-xs line-clamp-2 leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {displayExcerpt}
                      </p>
                      {targetOutcome && (
                        <div
                          className={`text-[11px] border px-3 py-2 rounded-xl flex items-start gap-1.5 line-clamp-2 ${
                            isLight
                              ? 'text-emerald-900 bg-emerald-50/80 border-emerald-200'
                              : 'text-emerald-300/95 bg-emerald-950/30 border-emerald-500/20'
                          }`}
                        >
                          <Target
                            size={13}
                            className={`shrink-0 mt-0.5 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          />
                          <span>{targetOutcome}</span>
                        </div>
                      )}
                    </div>

                    <div
                      className={`pt-3.5 border-t flex items-center justify-between text-xs font-bold ${
                        isLight ? 'border-slate-100' : 'border-slate-800/80'
                      }`}
                    >
                      <span className="text-slate-500 font-mono text-[11px]">{formattedDate}</span>
                      <span
                        className={`flex items-center gap-1 group-hover:-translate-x-1 transition-transform ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {isCourse ? 'ابدأ التعلم والتطبيق' : 'تصفح الشرائح'} <ArrowLeft size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* شريط الانتقال إلى مختبر Forge */}
        <div
          className={`rounded-3xl border p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6 ${
            isLight
              ? 'bg-gradient-to-l from-emerald-50/80 via-white to-cyan-50/60 border-emerald-200 shadow-sm'
              : 'bg-gradient-to-l from-emerald-950/35 via-[#080E1C] to-[#050A14] border-emerald-500/25'
          }`}
        >
          <div className="space-y-1.5 text-center md:text-right">
            <span
              className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5 ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}
            >
              <Compass size={14} /> NEXT ENGINEERING STEP
            </span>
            <h3
              className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              مستعد لبناء مشروع SaaS متكامل للإنتاج؟
            </h3>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              انتقل إلى مختبر XERIV Forge للحصول على المخططات الهندسية الكاملة ومصفوفات الإطلاق
            </p>
          </div>
          <Link
            to="/forge"
            className={`px-7 py-3.5 rounded-2xl font-bold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 transition-all ${
              isLight
                ? 'bg-slate-950 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.25)]'
            }`}
          >
            <span>افتح مختبر Forge</span>
            <ArrowUpLeft size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Decks;