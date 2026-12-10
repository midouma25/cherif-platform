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

const DeckCoverFallback = ({ title, slideTitle, isCourse }) => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#081020] via-[#050913] to-[#020408] p-6 pt-16 pb-16 flex flex-col justify-between overflow-hidden select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.16) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-emerald-500/15 rounded-full blur-[70px] pointer-events-none" />

    <div className="relative z-10 my-auto space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
        {isCourse ? <GraduationCap size={24} /> : <Crosshair size={22} />}
      </div>

      <h3 className="text-xl sm:text-2xl font-black text-white leading-snug line-clamp-4">
        {(slideTitle || title || 'كورس تطبيقي من الصفر').replace(/\*/g, '')}
      </h3>

      <div className="flex items-center gap-2">
        <div className="w-12 h-1 bg-gradient-to-l from-emerald-400 to-cyan-400 rounded-full" />
        <span className="text-[10px] font-mono text-emerald-400/80 uppercase" dir="ltr">
          {isCourse ? 'ZERO-TO-HERO LAB' : 'VISUAL PLAYBOOK'}
        </span>
      </div>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-white/[0.06] pt-3"
      dir="ltr"
    >
      <span>XERIV // ACADEMY</span>
      <span>4:5 COVER</span>
    </div>
  </div>
);

const Decks = () => {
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

  // حساب ملخص تقدم المتعلم عبر جميع الكورسات المحفوظة محلياً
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

  // بطاقات المعاينة ثلاثية الأبعاد في الـ Hero (تُغذّى من الكورسات الحقيقية إن وُجدت)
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
          'مسار عملي متدرج من الصفر للإطلاق الفعلي.'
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
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ===================================================================== */}
      {/* 1. استوديو الكورسات التطبيقية (Keynote Stack + Live Learner HUD)       */}
      {/* ===================================================================== */}
      <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden pt-28 pb-16 border-b border-white/[0.07]">
        {/* الفيديو الخلفي الحي المربوط بـ AutoFactory */}
        <XerivDynamicSlot
          slotId="decks_hero"
          variant="background"
          className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen pointer-events-none"
          fallback={
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen pointer-events-none"
            >
              <source
                src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4"
                type="video/mp4"
              />
            </video>
          }
        />

        {/* شبكة زمردية دقيقة وأقنعة قراءة */}
        <div
          className="absolute inset-0 opacity-[0.13] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(16,185,129,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.18) 1px, transparent 1px)',
            backgroundSize: '42px 42px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/95 via-[#030712]/78 to-[#030712]/88 pointer-events-none" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* العمود الأيمن (6 أعمدة): خطاب الأكاديمية التطبيقية + شريط التقدم الشخصي */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-mono font-black tracking-wider uppercase backdrop-blur-xl">
              <GalleryHorizontalEnd size={14} className="text-emerald-400" />
              <span>XERIV DECKS // ZERO-TO-HERO PLAYBOOKS</span>
            </div>

            <h1 className="heading-xeriv text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.14] tracking-tight">
              الكورسات التطبيقية، <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-emerald-300 via-teal-300 to-cyan-400">
                وأدلة التنفيذ الميداني.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed font-medium">
              مسارات تعليمية مقسّمة إلى شرائح ووحدات مركّزة تبدأ معك من الصفر المطلق بالأكواد والقوالب الجاهزة — صُممت لتنفيذ النتيجة الموعودة خطوة بخطوة.
            </p>

            {/* بطاقة التقدم الشخصي الحية (تتفاعل تلقائياً مع localStorage) */}
            <div className="bg-[#070D19]/90 backdrop-blur-2xl border border-emerald-500/25 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-emerald-300 flex items-center gap-1.5">
                  <Sparkles size={14} /> حالة تقدمك الشخصي في الأكاديمية
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {learnerStats.startedCount > 0
                    ? `${learnerStats.startedCount} مسارات نشطة • متوسط ${learnerStats.avgProgress}%`
                    : `${decks.length} مسار ودليل جاهز للبدء`}
                </span>
              </div>

              {learnerStats.resumeDeck ? (
                <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">استكمال من حيث توقفت:</p>
                    <p className="text-xs font-black text-white truncate">
                      {learnerStats.resumeDeck.title} ({learnerStats.resumeDeck.pct}%)
                    </p>
                  </div>
                  <Link
                    to={`/decks/${learnerStats.resumeDeck.id}`}
                    className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shrink-0 transition-all"
                  >
                    <Play size={13} />
                    <span>استكمل الآن</span>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('COURSE');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <GraduationCap size={15} />
                    <span>ابدأ أول كورس Zero-to-Hero</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('DECK');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-white/10 text-slate-200 font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Layers size={14} className="text-cyan-400" />
                    <span>تصفح الأدلة البصرية</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): رزمة الشرائح ثلاثية الأبعاد التفاعلية (3D Stacked Deck) */}
          <div className="lg:col-span-6">
            <div className="relative pt-6 pb-2">
              {/* البطاقات الخلفية المتراصة لإعطاء عمق 3D */}
              <div className="mx-auto w-[88%] h-12 rounded-t-3xl bg-emerald-500/10 border border-emerald-500/20 -mb-8 transition-all" />
              <div className="mx-auto w-[94%] h-12 rounded-t-3xl bg-[#0A1324] border border-emerald-500/25 -mb-8 transition-all" />

              {/* البطاقة الأمامية النشطة */}
              <div className="relative z-10 bg-[#080E1C]/95 backdrop-blur-2xl border border-emerald-500/35 rounded-3xl p-6 sm:p-8 shadow-[0_25px_75px_rgba(0,0,0,0.85)] space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800/90 pb-3.5">
                  <span className="text-[11px] font-mono font-black text-emerald-400" dir="ltr">
                    {keynoteSlides[safeCardIdx].step}
                  </span>
                  <span className="text-[10px] font-mono font-black text-cyan-300 bg-cyan-950/50 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
                    {keynoteSlides[safeCardIdx].tag}
                  </span>
                </div>

                <div className="space-y-3 min-h-[145px] flex flex-col justify-center">
                  <h2 className="heading-xeriv text-xl sm:text-2xl font-black text-white leading-snug">
                    {keynoteSlides[safeCardIdx].title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {keynoteSlides[safeCardIdx].summary}
                  </p>
                </div>

                <div className="bg-emerald-950/30 border border-emerald-500/25 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <Target size={15} className="text-emerald-400 shrink-0" />
                    <span className="line-clamp-1">{keynoteSlides[safeCardIdx].metric}</span>
                  </span>
                  {keynoteSlides[safeCardIdx].id && (
                    <Link
                      to={`/decks/${keynoteSlides[safeCardIdx].id}`}
                      className="text-[11px] font-black text-white bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 px-3 py-1 rounded-lg shrink-0 transition-colors"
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
                            ? 'w-7 bg-emerald-400'
                            : 'w-2 bg-slate-700 hover:bg-slate-500'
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
                      className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-400/50 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCardIdx((prev) => (prev + 1) % keynoteSlides.length)
                      }
                      className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-400/50 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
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
          <div className="flex flex-wrap items-center gap-2 bg-[#080E1C] p-1.5 rounded-2xl border border-white/[0.08]">
            {[
              { id: 'ALL', label: `الكل (${decks.length})` },
              { id: 'COURSE', label: '🎓 كورسات تطبيقية (Zero-to-Hero)' },
              { id: 'DECK', label: '🎴 أدلة بصرية' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFormatFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  formatFilter === tab.id
                    ? 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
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
              className="w-full bg-[#080E1C] border border-slate-800 focus:border-emerald-400/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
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
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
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
                className="h-[460px] rounded-3xl bg-[#080E1C] border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="text-center py-20 bg-[#080E1C] border border-slate-800 rounded-3xl space-y-3">
            <GalleryHorizontalEnd size={42} className="mx-auto text-slate-600" />
            <p className="text-slate-400 font-bold">
              {decks.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة بعد.'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية.'}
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
                  className="group bg-[#080E1C] border border-white/[0.08] hover:border-emerald-400/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)] hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#04070F]">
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
                      />
                    )}

                    <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur-md border border-white/15 text-emerald-300 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5">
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
                      <div className="absolute top-3 left-3 bg-amber-950/90 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full">
                        💬 "{deck.triggerKeyword}"
                      </div>
                    )}

                    {progressPct > 0 && (
                      <div className="absolute bottom-3 inset-x-3 bg-slate-950/90 backdrop-blur-md border border-emerald-500/40 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={11} /> تقدمك المحفوظ
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-l from-emerald-400 to-cyan-400"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2 className="heading-xeriv text-lg font-black text-white group-hover:text-emerald-300 transition-colors line-clamp-2">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {displayExcerpt}
                      </p>
                      {targetOutcome && (
                        <div className="text-[11px] text-emerald-300/95 bg-emerald-950/30 border border-emerald-500/20 px-3 py-2 rounded-xl flex items-start gap-1.5 line-clamp-2">
                          <Target size={13} className="shrink-0 mt-0.5 text-emerald-400" />
                          <span>{targetOutcome}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500 font-mono text-[11px]">{formattedDate}</span>
                      <span className="text-emerald-400 flex items-center gap-1 group-hover:-translate-x-1 transition-transform">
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
        <div className="rounded-3xl bg-gradient-to-l from-emerald-950/35 via-[#080E1C] to-[#050A14] border border-emerald-500/25 p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-right">
            <span className="text-xs font-mono font-black text-emerald-400 uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5">
              <Compass size={14} /> NEXT ENGINEERING STEP
            </span>
            <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white">
              مستعد لبناء مشروع SaaS متكامل للإنتاج؟
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              انتقل إلى مختبر XERIV Forge للحصول على المخططات الهندسية الكاملة ومصفوفات الإطلاق.
            </p>
          </div>
          <Link
            to="/forge"
            className="px-7 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 transition-all shadow-[0_0_25px_rgba(52,211,153,0.25)]"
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