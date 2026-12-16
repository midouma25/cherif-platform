import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Cpu,
  Layers,
  Activity,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowUpLeft,
  ChevronDown,
  Terminal,
  Zap,
  Server,
  Code2,
  Clock,
  CheckCircle2,
  Compass,
  Sparkles,
  Globe,
  FileCheck2,
  Sliders,
  Bell,
  Check,
  Lock,
  Workflow
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const HERO_SLIDES = [
  {
    id: 'core',
    tag: 'XERIV ECOSYSTEM',
    headline: 'نهندس البرمجيات المؤسسية المتكاملة',
    highlight: 'ونصوغ مسارات الاحتراف الرقمي من الفكرة إلى الإنتاج',
    subtext:
      'منظومة تقنية موحّدة تجمع تطوير الأنظمة حسب الطلب، المختبرات التطبيقية، والشهادات المهنية الموثّقة.'
  },
  {
    id: 'systems',
    tag: 'XERIV SYSTEMS // B2B',
    headline: 'برمجيات تُبنى على مقاس أعمالك',
    highlight: 'من التخطيط المعماري حتى التشغيل الكامل',
    subtext:
      'نطوّر المنصات المعقدة، أنظمة إدارة المؤسسات، وحلول الأتمتة والذكاء الاصطناعي بأداء فائق واعتمادية مطلقة.'
  },
  {
    id: 'forge-decks',
    tag: 'FORGE & DECKS // EXECUTION',
    headline: 'نحوّل الخرائط والقصص التقنية إلى تنفيذٍ فعلي',
    highlight: 'عبر مسارات تطبيقية وهندسة منتجات مدرّة للدخل',
    subtext:
      'تفكيك عملي لقصص البناء الواقعية وكراش كورسات مكثّفة لإطلاق مشاريع SaaS قابلة للنمو والربح.'
  },
  {
    id: 'vault-prime',
    tag: 'VAULT & PRIME // CREDENTIALS',
    headline: 'كفاءةٌ تُقاس بدقة وتُوثَّق بمعايير عالمية',
    highlight: 'اختبارات تحديد المستوى وشهادات مهنية تعزّز سيرتك الذاتية',
    subtext:
      'تقييم احترافي لمهاراتك في اللغات والبرمجة، يقودك إلى مسارات تأهيل شاملة بشهادات مشفّرة.'
  }
];

const INTENT_SHORTCUTS = [
  {
    targetId: 'wing-systems',
    label: 'بناء نظام أو موقع لشركتي',
    badge: 'Systems',
    icon: Cpu
  },
  {
    targetId: 'wing-decks',
    label: 'شرح قصص وكاروسيلات إنستغرام',
    badge: 'Decks',
    icon: Layers
  },
  {
    targetId: 'wing-forge',
    label: 'خرائط وهندسة أرباح SaaS',
    badge: 'Forge',
    icon: BookOpen
  },
  {
    targetId: 'wing-vault',
    label: 'شهادات مهنية شاملة للـ CV',
    badge: 'Vault',
    icon: Award
  },
  {
    targetId: 'wing-pulse',
    label: 'مقالات ومقارنات تقنية مجانية',
    badge: 'Pulse',
    icon: Activity
  },
  {
    targetId: 'wing-prime',
    label: 'اختبار تحديد المستوى والمحاكيات',
    badge: 'Prime',
    icon: Sliders
  }
];

const fallbackPulseHighlights = [
  {
    _id: 'preview-1',
    category: 'AI Agents & Systems',
    articleTitle: 'هندسة وكلاء الذكاء الاصطناعي المستقلين في بيئات الإنتاج',
    articleExcerpt:
      'تحليل معماري لكيفية بناء أنظمة تفكر وتنفذ المهام البرمجية والتجارية بدقة واستقلالية.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-2',
    category: 'Enterprise Architecture',
    articleTitle: 'تصميم أنظمة ERP & POS فائقة السرعة بمعمارية Offline-First',
    articleExcerpt:
      'كيف تضمن استمرارية العمليات المالية والمخزنية حتى عند انقطاع الاتصال بالشبكة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-3',
    category: 'Tech Benchmarks',
    articleTitle: 'مقارنة معمارية شاملة بين قواعد البيانات الحديثة للأنظمة عالية التزامن',
    articleExcerpt:
      'دراسة تقنية موضوعية تقارن الأداء، زمن الاستجابة، وتكلفة التشغيل في البيئات الإنتاجية.',
    createdAt: new Date().toISOString(),
    isFallback: true
  }
];

const LandingPage = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingPulse, setLoadingPulse] = useState(true);
  const [primeEmail, setPrimeEmail] = useState('');
  const [primeSubscribed, setPrimeSubscribed] = useState(false);

  // التبديل التلقائي لنصوص الواجهة الرئيسية
  useEffect(() => {
    if (heroPaused) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused]);

  // جلب أحدث مقالات Pulse
  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const pureArticles = res.data.data.filter(
            (item) =>
              !['crash_course', 'deck', 'business_saas', 'roadmap_steps'].includes(
                item.contentType
              )
          );
          setLatestArticles(
            (pureArticles.length > 0 ? pureArticles : res.data.data).slice(0, 3)
          );
        } else {
          setLatestArticles(fallbackPulseHighlights);
        }
      })
      .catch(() => {
        if (isMounted) setLatestArticles(fallbackPulseHighlights);
      })
      .finally(() => {
        if (isMounted) setLoadingPulse(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrimeNotify = (e) => {
    e.preventDefault();
    if (!primeEmail.trim()) return;
    setPrimeSubscribed(true);
    setPrimeEmail('');
  };

  const activeSlide = HERO_SLIDES[heroIndex];

  return (
    <div
      className={`flex flex-col min-h-screen transition-colors duration-300 ${
        isLight
          ? 'bg-[#F8FAFC] text-slate-700 selection:bg-cyan-500/20 selection:text-cyan-950'
          : 'bg-[#030712] text-slate-300 selection:bg-cyan-500/30 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      {/* ========================================================= */}
      {/* 1. الواجهة الرئيسية (Hero Section with Rotating Narrative) */}
      {/* ========================================================= */}
      <section
        className={`relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10 bg-[#030712] ${
          isLight ? 'border-b border-slate-200/80' : ''
        }`}
        style={{ backgroundColor: '#030712' }}
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        {/* الفيديو الخلفي الرئيسي */}
        <XerivDynamicSlot
          slotId="landing_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* تدرجات حماية التباين العلوي والسفلي */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/70 via-[#030712]/35 to-[#030712]/90 pointer-events-none" />

        {/* المحتوى المركزي المتبدل بسلاسة */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto my-auto flex flex-col items-center py-8">
          {/* شارة المسار النشط */}
          <div
            key={`tag-${activeSlide.id}`}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6 transition-all duration-500"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11px] font-mono font-bold tracking-[0.18em] text-cyan-200 uppercase" dir="ltr">
              {activeSlide.tag}
            </span>
          </div>

          {/* العنوان المتغير */}
          <div
            key={`copy-${activeSlide.id}`}
            className="min-h-[185px] sm:min-h-[175px] flex flex-col items-center justify-center transition-all duration-500"
          >
            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl lg:text-[3.35rem] font-bold leading-[1.32] mb-5 text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.92)]"
              style={{ color: '#FFFFFF' }}
            >
              {activeSlide.headline}
              <span className="block mt-1.5 text-transparent bg-clip-text bg-gradient-to-l from-white via-cyan-200 to-cyan-400">
                {activeSlide.highlight}
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-[1.85] text-slate-100 font-normal drop-shadow-[0_2px_14px_rgba(3,7,18,0.95)]"
              style={{ color: '#F1F5F9' }}
            >
              {activeSlide.subtext}
            </p>
          </div>

          {/* مؤشرات التبديل التفاعلية للشرائح */}
          <div className="flex items-center gap-2 mt-4 mb-8" role="tablist" aria-label="عرض محاور XERIV">
            {HERO_SLIDES.map((slide, idx) => {
              const isCurrent = idx === heroIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={slide.tag}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-10 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]'
                      : 'w-2.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              );
            })}
          </div>

          {/* أزرار الإجراء الرئيسية */}
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('intent-router')}
              className="px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.4)]"
              style={{ backgroundColor: '#22D3EE', color: '#020617' }}
            >
              <span>استكشف أجنحة المنظومة</span>
              <ChevronDown size={17} />
            </button>

            <Link
              to="/systems"
              className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all ${
                isLight
                  ? 'bg-white/95 hover:bg-white text-slate-950 border border-white shadow-[0_8px_25px_rgba(3,7,18,0.35)]'
                  : 'bg-[#030712]/80 hover:bg-[#070D19] text-white border border-white/25 hover:border-cyan-400/60 backdrop-blur-xl'
              }`}
              style={{
                backgroundColor: isLight ? '#FFFFFF' : 'rgba(3, 7, 18, 0.8)',
                borderColor: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.25)',
                color: isLight ? '#020617' : '#FFFFFF'
              }}
            >
              <span>اطلب نظاماً مخصصاً</span>
              <ArrowUpLeft size={17} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
            </Link>
          </div>
        </div>

        {/* شريط القياس والمؤشرات الهندسية */}
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 mt-4">
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-4 backdrop-blur-2xl border rounded-3xl p-4 sm:p-5 ${
              isLight
                ? 'bg-white/95 border-white ring-1 ring-inset ring-white shadow-[0_18px_50px_rgba(15,23,42,0.16)]'
                : 'bg-[#030712]/80 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)]'
            }`}
          >
            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p className={`text-[10px] font-mono uppercase tracking-wider font-bold ${isLight ? 'text-cyan-700' : 'text-cyan-300'}`}>
                CUSTOM SYSTEMS
              </p>
              <p className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                E2E
              </p>
              <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                تطوير متكامل حسب الطلب
              </p>
            </div>

            <div className={`md:border-l md:pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p className={`text-[10px] font-mono uppercase tracking-wider font-bold ${isLight ? 'text-indigo-700' : 'text-indigo-300'}`}>
                ECOSYSTEM WINGS
              </p>
              <p className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                06
              </p>
              <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                أجنحة مترابطة في منصة واحدة
              </p>
            </div>

            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p className={`text-[10px] font-mono uppercase tracking-wider font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                CREDENTIALS
              </p>
              <p className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                SHA-256
              </p>
              <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                شهادات موثقة ببصمة تشفيرية
              </p>
            </div>

            <div>
              <p className={`text-[10px] font-mono uppercase tracking-wider font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
                GLOBAL TRACKS
              </p>
              <p className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                07+
              </p>
              <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                لغات عالمية ومسارات برمجية
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. بوابة التوجيه السريع (Instagram-to-XERIV Intent Router) */}
      {/* ========================================================= */}
      <section
        id="intent-router"
        className={`relative py-12 px-6 border-b transition-colors ${
          isLight
            ? 'bg-white border-slate-200/90'
            : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1 shrink-0">
            <span
              className={`text-[11px] font-mono font-bold tracking-[0.18em] uppercase ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              DIRECT ACCESS // اختر وجهتك
            </span>
            <h2
              className={`heading-xeriv text-lg sm:text-xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              وصلت من إنستغرام؟ انتقل مباشرة إلى الجناح المطلوب
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {INTENT_SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.targetId}
                  type="button"
                  onClick={() => scrollToSection(item.targetId)}
                  className={`group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 hover:bg-slate-950 text-slate-800 hover:text-white border-slate-200 hover:border-slate-950 shadow-xs'
                      : 'bg-[#0B1222] hover:bg-cyan-500/15 text-slate-200 hover:text-cyan-300 border-white/10 hover:border-cyan-400/40'
                  }`}
                >
                  <Icon
                    size={15}
                    className={
                      isLight
                        ? 'text-cyan-700 group-hover:text-cyan-300'
                        : 'text-cyan-400'
                    }
                  />
                  <span>{item.label}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isLight
                        ? 'bg-white text-slate-500 group-hover:bg-white/15 group-hover:text-cyan-200'
                        : 'bg-white/5 text-slate-400 group-hover:text-cyan-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. الجناح الأول: XERIV SYSTEMS (Enterprise Viewport Frame) */}
      {/* ========================================================= */}
      <section
        id="wing-systems"
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* النص التعريفي */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                01 // XERIV SYSTEMS
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                    : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                }`}
              >
                B2B &amp; CUSTOM ENGINEERING
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              تطوير البرمجيات المعقدة والمنصات حسب الطلب
            </h2>

            <p
              className={`text-sm sm:text-base leading-[1.85] ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              نبني للشركات ورواد الأعمال أنظمة متكاملة من التأسيس المعماري حتى الإطلاق الكامل: أنظمة إدارة الموارد ونقاط البيع (ERP &amp; POS)، المنصات السحابية، محركات الأتمتة، وحلول الذكاء الاصطناعي المخصصة.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                'هندسة برمجية كاملة (End-to-End) مصممة وفق متطلبات عملك الدقيقة',
                'أداء فائق ودعم العمل دون انقطاع (Offline-First) مع حماية شاملة للبيانات',
                'ملكية كاملة للكود المصدري وقابلية توسع مستدامة للمؤسسات'
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <CheckCircle2
                    size={17}
                    className={`shrink-0 mt-0.5 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}
                  />
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 flex flex-wrap items-center gap-3.5">
              <Link
                to="/systems"
                className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.16)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.3)]'
                }`}
              >
                <span>استعرض الأنظمة واطلب مشروعك</span>
                <ArrowUpLeft size={17} />
              </Link>
            </div>
          </div>

          {/* إطار الفيديو 1: نافذة نظام مؤسسي (Enterprise OS Viewport) */}
          <div className="lg:col-span-7">
            <div
              className={`rounded-3xl border overflow-hidden transition-all ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-[0_25px_65px_rgba(15,23,42,0.12)]'
                  : 'bg-[#080E1C] border-cyan-500/25 shadow-[0_25px_70px_rgba(6,182,212,0.12)]'
              }`}
            >
              {/* شريط علوي للنظام */}
              <div
                className={`px-5 py-3.5 border-b flex items-center justify-between ${
                  isLight
                    ? 'bg-slate-50 border-slate-200/80'
                    : 'bg-[#050914] border-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span
                    className={`mr-3 text-[11px] font-mono ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                    dir="ltr"
                  >
                    systems.xeriv.io // production-cluster
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md ${
                    isLight
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}
                  dir="ltr"
                >
                  SLA 99.98%
                </span>
              </div>

              {/* حاوية الفيديو */}
              <div className="relative aspect-[16/10] w-full bg-[#030712] overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.22),transparent_60%)]" />
                <XerivDynamicSlot
                  slotId="landing_systems_video"
                  variant="background"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#030712]/90 via-[#030712]/40 to-transparent flex items-center justify-between text-xs text-white">
                  <span className="font-mono text-[11px] text-cyan-300" dir="ltr">
                    ERP • POS • ALGO ENGINES • BESPOKE WEB
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 text-[11px]">
                    بناء مخصص بالكامل
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. الجناح الثاني: XERIV DECKS (3D Carousel Story Stack)   */}
      {/* ========================================================= */}
      <section
        id="wing-decks"
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* إطار الفيديو 2: رزمة كاروسيل تفاعلية (4:5 Layered Carousel Frame) */}
          <div className="lg:col-span-6 order-2 lg:order-1 flex justify-center">
            <div className="relative w-full max-w-[400px] py-4">
              {/* بطاقات خلفية متدرجة تحاكي شرائح الكاروسيل */}
              <div
                className={`absolute inset-y-7 -right-4 w-full rounded-3xl border rotate-3 transition-colors ${
                  isLight
                    ? 'bg-purple-100/70 border-purple-200'
                    : 'bg-purple-950/30 border-purple-500/20'
                }`}
              />
              <div
                className={`absolute inset-y-7 -left-4 w-full rounded-3xl border -rotate-3 transition-colors ${
                  isLight
                    ? 'bg-white border-slate-200 shadow-sm'
                    : 'bg-[#0A1122] border-white/10'
                }`}
              />

              {/* البطاقة الأمامية للفيديو */}
              <div
                className={`relative aspect-[4/5] w-full rounded-3xl border overflow-hidden bg-[#030712] ${
                  isLight
                    ? 'border-purple-200 shadow-[0_25px_60px_rgba(147,51,234,0.16)]'
                    : 'border-purple-500/35 shadow-[0_25px_70px_rgba(168,85,247,0.18)]'
                }`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.28),transparent_65%)]" />
                <XerivDynamicSlot
                  slotId="landing_decks_video"
                  variant="background"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* شريط تقدم الشرائح العلوي بأسلوب القصص */}
                <div className="absolute top-4 inset-x-4 z-10 grid grid-cols-5 gap-1.5">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-1 rounded-full ${
                        bar === 0 ? 'bg-purple-400' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>

                {/* بطاقة سفلية توضيحية */}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#030712]/95 via-[#030712]/65 to-transparent text-white">
                  <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-purple-300 mb-1" dir="ltr">
                    IG CAROUSEL → DEEP STORY
                  </span>
                  <p className="text-sm font-bold leading-snug">
                    ما وراء الكواليس: التفاصيل الكاملة لكل قصة تقنية نشاركها
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* النص التعريفي */}
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                  isLight ? 'text-purple-700' : 'text-purple-400'
                }`}
              >
                02 // XERIV DECKS
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                    : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                }`}
              >
                VISUAL STORY PLAYBOOKS
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              الشرح التفصيلي لقصص وكاروسيلات الإنستغرام
            </h2>

            <p
              className={`text-sm sm:text-base leading-[1.85] ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              كل كاروسيل قصصي نطلقه على إنستغرام يختصر تجربةً حقيقية؛ وهنا في <strong className={isLight ? 'text-slate-900' : 'text-white'}>Xeriv Decks</strong> نفتح لك الملف الكامل: كيف بدأنا، ما العقبات التي واجهتنا، وكيف نُفِّذ الحل خطوة بخطوة.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div
                className={`p-4 rounded-2xl border ${
                  isLight
                    ? 'bg-white border-slate-200/90'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <p className={`font-bold text-sm mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  تفكيك كامل للقصة
                </p>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  انتقل من الشرائح المختصرة على إنستغرام إلى السياق الكامل والأدوات المستخدمة.
                </p>
              </div>
              <div
                className={`p-4 rounded-2xl border ${
                  isLight
                    ? 'bg-white border-slate-200/90'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <p className={`font-bold text-sm mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  تطبيق متدرج وتفاعلي
                </p>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  وحدات منظمة تحفظ تقدمك الشخصي وتمنحك خطوات عملية قابلة للتكرار.
                </p>
              </div>
            </div>

            <div className="pt-3">
              <Link
                to="/decks"
                className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-[0_10px_25px_rgba(147,51,234,0.2)]'
                    : 'bg-purple-500 hover:bg-purple-400 text-white shadow-[0_0_30px_rgba(168,85,247,0.35)]'
                }`}
              >
                <span>تصفح المكتبة والقصص الكاملة</span>
                <ArrowUpLeft size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. الجناح الثالث: XERIV FORGE (Blueprint & SaaS Lab)      */}
      {/* ========================================================= */}
      <section
        id="wing-forge"
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* النص التعريفي */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                03 // XERIV FORGE
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                }`}
              >
                CRASH COURSES &amp; SAAS BLUEPRINTS
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              خرائط التنفيذ وهندسة المنتجات المدرّة للدخل
            </h2>

            <p
              className={`text-sm sm:text-base leading-[1.85] ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              مختبر مكثّف يقدّم <strong className={isLight ? 'text-slate-900' : 'text-white'}>Crash Courses</strong> احترافية تفصّل خرائط الطريق المنشورة في الكاروسيل، وتكشف لك البنية التقنية والتجارية لبناء منصات <strong className={isLight ? 'text-slate-900' : 'text-white'}>Micro-SaaS</strong> و <strong className={isLight ? 'text-slate-900' : 'text-white'}>Enterprise SaaS</strong> عالية الربحية.
            </p>

            {/* بطاقة الربط المباشر مع Vault */}
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                isLight
                  ? 'bg-emerald-50/70 border-emerald-200/90 text-slate-700'
                  : 'bg-emerald-950/20 border-emerald-500/25 text-slate-300'
              }`}
            >
              <Award
                size={20}
                className={`shrink-0 mt-0.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
              />
              <div className="text-xs leading-relaxed">
                <span className={`font-bold block mb-0.5 ${isLight ? 'text-emerald-900' : 'text-emerald-300'}`}>
                  تريد التعمق والحصول على اعتماد مهني؟
                </span>
                كل مسار مكثّف في Forge يرتبط ببرامج التأهيل الشاملة في{' '}
                <Link
                  to="/vault"
                  className={`font-bold underline underline-offset-4 ${
                    isLight ? 'text-emerald-800' : 'text-emerald-400'
                  }`}
                >
                  Xeriv Vault
                </Link>{' '}
                حيث تبدأ من الصفر حتى نيل شهادة مهنية موثّقة تعزّز سيرتك الذاتية.
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/forge"
                className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-[0_10px_25px_rgba(217,119,6,0.22)]'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.3)]'
                }`}
              >
                <span>ادخل مختبر Forge</span>
                <ArrowUpLeft size={17} />
              </Link>
            </div>
          </div>

          {/* إطار الفيديو 3: محطة عمل الأكواد والمخططات (IDE & Blueprint Frame) */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* بطاقة مواصفات عائمة في الزاوية */}
              <div
                className={`hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl absolute -bottom-5 -right-5 z-20 ${
                  isLight
                    ? 'bg-white/95 border-amber-200 shadow-[0_15px_35px_rgba(15,23,42,0.12)]'
                    : 'bg-[#0B1222]/95 border-amber-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.7)]'
                }`}
              >
                <div
                  className={`p-2 rounded-xl ${
                    isLight ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  <Terminal size={18} />
                </div>
                <div>
                  <p className={`text-xs font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    مخططات إنتاج جاهزة
                  </p>
                  <p className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`} dir="ltr">
                    Roadmaps + Revenue Architecture
                  </p>
                </div>
              </div>

              <div
                className={`rounded-3xl border overflow-hidden ${
                  isLight
                    ? 'bg-white border-amber-200/90 shadow-[0_25px_65px_rgba(217,119,6,0.1)]'
                    : 'bg-[#080E1C] border-amber-500/25 shadow-[0_25px_70px_rgba(245,158,11,0.12)]'
                }`}
              >
                {/* تبويبات بيئة التطوير */}
                <div
                  className={`px-4 py-3 border-b flex items-center justify-between text-[11px] font-mono ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-600'
                      : 'bg-[#060B17] border-white/[0.07] text-slate-400'
                  }`}
                  dir="ltr"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-md font-bold ${
                        isLight
                          ? 'bg-amber-100/80 text-amber-900'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      saas-blueprint.ts
                    </span>
                    <span className="px-2 py-1 opacity-70">roadmap-matrix.md</span>
                  </div>
                  <span className="text-amber-500 font-bold">CRASH LAB</span>
                </div>

                {/* حاوية الفيديو */}
                <div className="relative aspect-[16/9] w-full bg-[#030712] overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.2),transparent_65%)]" />
                  <XerivDynamicSlot
                    slotId="landing_forge_video"
                    variant="background"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. الجناح الرابع: XERIV VAULT (Cryptographic Academy)     */}
      {/* ========================================================= */}
      <section
        id="wing-vault"
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* إطار الفيديو 4: غرفة الاعتمادات التشفيرية (Vault Shield Frame) */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div
              className={`rounded-3xl p-2.5 border transition-all ${
                isLight
                  ? 'bg-white border-emerald-200 shadow-[0_25px_65px_rgba(5,150,105,0.12)]'
                  : 'bg-[#070E1A] border-emerald-500/30 shadow-[0_25px_75px_rgba(16,185,129,0.14)]'
              }`}
            >
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#030712]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.25),transparent_60%)]" />
                <XerivDynamicSlot
                  slotId="landing_vault_video"
                  variant="background"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* ختم الشهادة التشفيرية */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#030712]/85 backdrop-blur-md border border-emerald-400/40 text-emerald-300 text-[11px] font-mono">
                  <FileCheck2 size={14} />
                  <span dir="ltr">VERIFIED // SHA-256</span>
                </div>

                {/* شريط التخصصات السفلي */}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#030712]/95 via-[#030712]/70 to-transparent text-white">
                  <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-200">
                      اللغات السبع العالمية
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-slate-200">
                      لغات البرمجة والأنظمة
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-slate-200">
                      مشاريع تطبيقية موثقة
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* النص التعريفي */}
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                04 // XERIV VAULT
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                PROFESSIONAL CERTIFICATIONS
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              أكاديمية الاعتمادات المهنية الشاملة
            </h2>

            <p
              className={`text-sm sm:text-base leading-[1.85] ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              منصة تأهيل متكاملة بمستوى عالمي تجمع كراش كورسات متسلسلة ودروساً تطبيقية تحت مظلة شهادات مهنية احترافية في <strong className={isLight ? 'text-slate-900' : 'text-white'}>اللغات السبع العالمية، لغات البرمجة، وهندسة المشاريع</strong>—ترافقك من الصفر حتى الإتقان.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                'منهج متكامل يجمع التأسيس النظري، التطبيق العملي، وتسليم المشاريع النهائية',
                'شهادة مهنية مدفوعة ومعتمدة توثّق كافة المهارات والمشاريع التي أنجزتها لتقوية سيرتك الذاتية (CV)',
                'تحقق رقمي فوري ببصمة تشفيرية تمنح أصحاب العمل ثقة مطلقة في كفاءتك'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <CheckCircle2
                    size={17}
                    className={`shrink-0 mt-0.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                  />
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3">
              <Link
                to="/vault"
                className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-[0_10px_25px_rgba(4,120,87,0.22)]'
                    : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_30px_rgba(52,211,153,0.3)]'
                }`}
              >
                <span>استكشف الشهادات المهنية ومدقق الاعتماد</span>
                <ArrowUpLeft size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. الجناح الخامس: XERIV PULSE (Research Radar & Feed)     */}
      {/* ========================================================= */}
      <section
        id="wing-pulse"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          {/* الجزء العلوي: التعريف + الفيديو */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5">
                <span
                  className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                    isLight ? 'text-indigo-700' : 'text-indigo-400'
                  }`}
                >
                  05 // XERIV PULSE
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                  }`}
                >
                  FREE TECHNICAL RESEARCH
                </span>
              </div>

              <h2
                className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                المرصد الهندسي والمقارنات التقنية المعمّقة
              </h2>

              <p
                className={`text-sm sm:text-base leading-[1.85] ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                مكتبة معرفية مجانية بالكامل تقدّم مقالات هندسية رصينة ومقارنات تقنية موضوعية بين الأطر البرمجية، البنى المعمارية، وأدوات الذكاء الاصطناعي—مكتوبة بلغة المهندسين دون حشو تسويقي.
              </p>

              <div className="pt-2">
                <Link
                  to="/pulse"
                  className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] ${
                    isLight
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_10px_25px_rgba(79,70,229,0.2)]'
                      : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_30px_rgba(99,102,241,0.35)]'
                  }`}
                >
                  <span>تصفح جميع المقالات والمقارنات</span>
                  <ArrowUpLeft size={17} />
                </Link>
              </div>
            </div>

            {/* إطار الفيديو 5: رادار التحليل المعماري (Oscilloscope Wide Frame) */}
            <div className="lg:col-span-6">
              <div
                className={`relative rounded-[2rem] border overflow-hidden ${
                  isLight
                    ? 'bg-white border-indigo-200/90 shadow-[0_22px_55px_rgba(79,70,229,0.1)]'
                    : 'bg-[#080E1C] border-indigo-500/25 shadow-[0_22px_65px_rgba(99,102,241,0.14)]'
                }`}
              >
                <div className="relative aspect-[16/9] w-full bg-[#030712] overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.26),transparent_65%)]" />
                  <XerivDynamicSlot
                    slotId="landing_pulse_video"
                    variant="background"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#030712]/80 backdrop-blur-md border border-indigo-400/30 text-[11px] font-mono text-indigo-300">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                    <span dir="ltr">PULSE RADAR // LIVE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* الجزء السفلي: أحدث 3 مقالات من المرصد */}
          {loadingPulse ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className={`h-60 rounded-3xl border animate-pulse p-6 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestArticles.map((art) => (
                <Link
                  key={art._id}
                  to={art.isFallback ? '/pulse' : `/article/${art._id}`}
                  className={`group border rounded-3xl p-7 flex flex-col justify-between transition-all ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.07] hover:border-indigo-500/50 hover:shadow-[0_0_35px_rgba(99,102,241,0.14)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`px-3 py-1 rounded-full border font-bold ${
                          isLight
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                        }`}
                      >
                        {art.category || 'هندسة وتقنية'}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                        <Clock size={12} />
                        {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    <h3
                      className={`heading-xeriv text-lg font-bold transition-colors line-clamp-2 leading-snug ${
                        isLight
                          ? 'text-slate-950 group-hover:text-indigo-700'
                          : 'text-white group-hover:text-indigo-300'
                      }`}
                    >
                      {art.articleTitle}
                    </h3>

                    <p
                      className={`text-xs leading-relaxed line-clamp-3 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {art.articleExcerpt}
                    </p>
                  </div>

                  <div
                    className={`pt-5 mt-6 border-t flex items-center justify-between text-xs font-bold ${
                      isLight
                        ? 'border-slate-100 text-indigo-700'
                        : 'border-slate-800/70 text-indigo-400'
                    }`}
                  >
                    <span>اقرأ الدراسة الكاملة</span>
                    <ArrowUpLeft
                      size={16}
                      className="group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 8. الجناح السادس: XERIV PRIME (Coming Soon Assessment Hub) */}
      {/* ========================================================= */}
      <section
        id="wing-prime"
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* النص التعريفي ونموذج الإشعار */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`text-xs font-mono font-bold tracking-[0.2em] uppercase ${
                  isLight ? 'text-sky-700' : 'text-sky-400'
                }`}
              >
                06 // XERIV PRIME
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                  isLight
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                }`}
              >
                Coming Soon • Q2 Release
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.3] ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              مركز التقييم وتحديد المستوى والمحاكيات التفاعلية
            </h2>

            <p
              className={`text-sm sm:text-base leading-[1.85] ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              منصة تشخيص ذكية تقيس مستواك الفعلي بدقة في <strong className={isLight ? 'text-slate-900' : 'text-white'}>اللغات الأجنبية</strong> و<strong className={isLight ? 'text-slate-900' : 'text-white'}>لغات البرمجة</strong>، وتزوّدك بتقرير تفصيلي لنقاط القوة والفجوات المعرفية، مع ترشيح الشهادة المهنية الأنسب لك داخل <strong className={isLight ? 'text-slate-900' : 'text-white'}>Xeriv Vault</strong>—مدعومة بمحاكيات مجانية للتجربة الفورية.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                { icon: Globe, title: 'اختبارات اللغات', desc: 'تحديد دقيق للمستوى ونقاط الضعف' },
                { icon: Code2, title: 'تقييم البرمجة', desc: 'اختبارات عملية ومحاكيات مجانية' },
                { icon: Compass, title: 'مسار Vault المقترح', desc: 'توجيه مباشر للشهادة المناسبة' }
              ].map((feat) => {
                const FeatIcon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className={`p-3.5 rounded-2xl border ${
                      isLight
                        ? 'bg-white border-slate-200/90'
                        : 'bg-[#080E1C] border-white/[0.07]'
                    }`}
                  >
                    <FeatIcon
                      size={18}
                      className={`mb-2 ${isLight ? 'text-sky-700' : 'text-sky-400'}`}
                    />
                    <p className={`text-xs font-bold mb-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                      {feat.title}
                    </p>
                    <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* نموذج التسجيل للوصول المبكر */}
            <div className="pt-2">
              {primeSubscribed ? (
                <div
                  className={`p-4 rounded-2xl border flex items-center gap-3 text-xs sm:text-sm font-bold ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  <Check size={18} />
                  <span>تم تسجيل بريدك بنجاح؛ ستصلك دعوة الوصول المبكر فور إطلاق Xeriv Prime.</span>
                </div>
              ) : (
                <form onSubmit={handlePrimeNotify} className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
                  <input
                    type="email"
                    required
                    value={primeEmail}
                    onChange={(e) => setPrimeEmail(e.target.value)}
                    placeholder="أدخل بريدك الإلكتروني لحجز أولوية الدخول..."
                    className={`flex-1 px-4 py-3.5 rounded-2xl border text-xs sm:text-sm outline-none transition-colors ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-950 placeholder:text-slate-400 focus:border-sky-600'
                        : 'bg-[#080E1C] border-slate-700 text-white placeholder:text-slate-500 focus:border-sky-400'
                    }`}
                  />
                  <button
                    type="submit"
                    className={`px-6 py-3.5 rounded-2xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                      isLight
                        ? 'bg-slate-950 hover:bg-slate-800 text-white'
                        : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                    }`}
                  >
                    <Bell size={16} />
                    <span>أعلمني عند الإطلاق</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* إطار الفيديو 6: شاشة التشخيص والمحاكاة (Diagnostic Console Frame) */}
          <div className="lg:col-span-6">
            <div
              className={`rounded-3xl border overflow-hidden relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-[0_25px_65px_rgba(15,23,42,0.1)]'
                  : 'bg-[#080E1C] border-sky-500/25 shadow-[0_25px_70px_rgba(56,189,248,0.12)]'
              }`}
            >
              <div
                className={`px-5 py-3.5 border-b flex items-center justify-between ${
                  isLight
                    ? 'bg-slate-50 border-slate-200/80'
                    : 'bg-[#050914] border-white/[0.07]'
                }`}
              >
                <span
                  className={`text-[11px] font-mono font-bold flex items-center gap-2 ${
                    isLight ? 'text-slate-700' : 'text-sky-300'
                  }`}
                  dir="ltr"
                >
                  <ShieldCheck size={15} /> XERIV PRIME // DIAGNOSTIC ENGINE
                </span>
                <span
                  className={`text-[10px] font-mono px-2.5 py-0.5 rounded-md border ${
                    isLight
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                  dir="ltr"
                >
                  IN CALIBRATION
                </span>
              </div>

              <div className="relative aspect-[16/10] w-full bg-[#030712] overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.22),transparent_65%)]" />
                <XerivDynamicSlot
                  slotId="landing_prime_video"
                  variant="background"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#030712]/95 via-[#030712]/60 to-transparent text-white flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-sky-300">محرك القياس الذكي</p>
                    <p className="text-[11px] text-slate-300">
                      تحليل المستوى • كشف الفجوات • ترشيح مسار Vault
                    </p>
                  </div>
                  <span className="p-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
                    <Lock size={16} className="text-amber-300" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 9. مسار التطور المتكامل (Unified Ecosystem Flywheel)       */}
      {/* ========================================================= */}
      <section
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span
              className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              ECOSYSTEM ARCHITECTURE
            </span>
            <h2
              className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              كيف تترابط أجنحة XERIV لخدمتك؟
            </h2>
            <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              صُمّمت المنصة كدورة متكاملة تنقلك من الاستكشاف المعرفي المجاني إلى الاحتراف المعتمد أو امتلاك برمجياتك الخاصة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                01
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                }`}
              >
                <Workflow size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                استكشف وتعلّم مجاناً
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                تعمّق في مقالات ومقارنات <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Pulse</strong>، وتابع كواليس القصص في <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Decks</strong>، وطبّق خرائط <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Forge</strong>.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                02
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}
              >
                <Award size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                قِس مستواك وتوّج مسارك بشهادة
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                حدّد مستواك عبر <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Prime</strong>، والتحق ببرامج <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Vault</strong> الشاملة لنيل شهادة مهنية مشفّرة تعزّز سيرتك الذاتية.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                03
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                }`}
              >
                <Server size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                أطلق برمجيات شركتك الخاصة
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                إذا كنت تدير مؤسسة أو مشروعاً طموحاً، يتولى فريق <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Xeriv Systems</strong> بناء منظومتك البرمجية بالكامل.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 10. دعوة الانضمام النهائية (Final CTA)                    */}
      {/* ========================================================= */}
      <section
        className={`relative py-24 px-6 transition-colors ${
          isLight ? 'bg-[#F1F5F9]' : 'bg-[#050A16]'
        }`}
      >
        <div
          className={`max-w-6xl mx-auto border rounded-3xl p-10 md:p-14 relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-white via-cyan-50/70 to-indigo-50/70 border-cyan-200 shadow-[0_20px_60px_rgba(8,145,178,0.1)]'
              : 'bg-gradient-to-br from-[#080E1C] via-[#0D172A] to-[#071122] border-cyan-500/30 shadow-[0_0_70px_rgba(6,182,212,0.14)]'
          }`}
        >
          <div
            className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
              isLight ? 'via-cyan-600' : 'via-cyan-400'
            } to-transparent`}
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center lg:text-right max-w-xl">
              <span
                className={`inline-block text-xs font-bold tracking-widest uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                START WITH XERIV
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                اختر مسارك وابدأ التنفيذ الآن
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                أنشئ حسابك الموحّد لحفظ تقدمك في المسارات التطبيقية، الوصول إلى الموارد الهندسية، أو طلب تطوير نظام مخصص لأعمالك.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 shrink-0 w-full lg:w-auto justify-center">
              <Link
                to="/auth"
                className={`w-full sm:w-auto font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.35)]'
                }`}
              >
                <span>أنشئ حسابك مجاناً</span>
                <ArrowUpLeft size={17} />
              </Link>
              <Link
                to="/systems"
                className={`w-full sm:w-auto border font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-sm'
                    : 'bg-slate-950 hover:bg-slate-900 text-slate-200 border-slate-700'
                }`}
              >
                <span>اطلب مشروعاً برمجياً</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;