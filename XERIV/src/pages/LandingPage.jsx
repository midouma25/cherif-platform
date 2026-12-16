import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Cpu,
  Layers,
  Activity,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowUpLeft,
  ArrowUp,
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
  Target,
  Briefcase,
  GraduationCap,
  Sliders,
  Lock
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

/* ============================================================================
0. خريطة المسارات الموحدة المطابقة لملف App.jsx (Single Source of Truth)
   ============================================================================ */
const APP_ROUTES = {
  home: '/',
  systems: '/systems',
  pulse: '/pulse',
  articleDetails: (id) => `/article/${id}`,
  forge: '/forge',
  forgeDetails: (id) => `/forge/${id}`,
  decks: '/decks',
  deckDetails: (slug) => `/decks/${slug}`,
  auth: '/auth',
  vault: '/vault'
};

/* ============================================================================
0.1 محرك التمرير الذكي عند التنقل من LandingPage (Session + TTL Scroll Engine)
    - يجبر الصفحة الهدف على البدء من الأعلى (0, 0) إذا:
      1) لم يكن المستخدم بداخلها حالياً
      2) ولم يزرها في هذه الجلسة، أو مرّت مدة ROUTE_VISIT_TTL_MS منذ آخر دخول
   ============================================================================ */
const ROUTE_VISIT_STORAGE_KEY = 'xeriv_route_visit_telemetry_v1';
const ROUTE_VISIT_TTL_MS = 10 * 60 * 1000; // 10 دقائق (قابل للتعديل حسب رغبتك)

const getNormalizedPath = (to) => {
  if (typeof to === 'string') {
    return to.split('?')[0].split('#')[0] || '/';
  }
  if (to && typeof to === 'object' && to.pathname) {
    return to.pathname;
  }
  return '/';
};

const readVisitTelemetry = () => {
  try {
    const raw = sessionStorage.getItem(ROUTE_VISIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const writeVisitTelemetry = (data) => {
  try {
    sessionStorage.setItem(ROUTE_VISIT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص الصارم
  }
};

const forceInstantScrollTop = () => {
  if (typeof window === 'undefined') return;

  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  const resetNow = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  // تنفيذ فوري + بعد رسم إطار المتصفح لضمان تجاوز أي استعادة تمرير قديمة
  resetNow();
  requestAnimationFrame(() => {
    resetNow();
    setTimeout(resetNow, 0);
    setTimeout(resetNow, 60);
  });
};

const XerivSmartLink = ({ to, onClick, state, children, ...rest }) => {
  const location = useLocation();
  const targetPath = getNormalizedPath(to);

  const handleSmartNavigation = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;

    const now = Date.now();
    const isDifferentPage = location.pathname !== targetPath;

    if (!isDifferentPage) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    const telemetry = readVisitTelemetry();
    const previousVisit = telemetry[targetPath];
    const isFirstVisitInSession = !previousVisit;
    const isVisitExpired =
      previousVisit && now - Number(previousVisit.enteredAt || 0) > ROUTE_VISIT_TTL_MS;

    const shouldForceTop = isFirstVisitInSession || isVisitExpired;

    // تحديث سجل الجلسة لهذه الصفحة
    telemetry[targetPath] = {
      enteredAt: now,
      from: location.pathname
    };
    writeVisitTelemetry(telemetry);

    if (shouldForceTop) {
      forceInstantScrollTop();
    }
  };

  return (
    <Link
      to={to}
      onClick={handleSmartNavigation}
      state={{
        ...(state || {}),
        fromLanding: true,
        navigatedAt: Date.now()
      }}
      {...rest}
    >
      {children}
    </Link>
  );
};

/* حلّ المسار الديناميكي لأي محتوى قادم من الخادم بما يتوافق مع App.jsx */
const resolveContentRoute = (item) => {
  if (!item || item.isFallback) return APP_ROUTES.pulse;

  if (item.contentType === 'deck') {
    return item.slug ? APP_ROUTES.deckDetails(item.slug) : APP_ROUTES.decks;
  }

  if (['crash_course', 'business_saas', 'roadmap_steps'].includes(item.contentType)) {
    return item._id ? APP_ROUTES.forgeDetails(item._id) : APP_ROUTES.forge;
  }

  return item._id ? APP_ROUTES.articleDetails(item._id) : APP_ROUTES.pulse;
};

/* ============================================================================
1. صياغات الهوية المتجددة في الواجهة الرئيسية (Eloquent Rotating Hero Theses)
   ============================================================================ */
const HERO_STATEMENTS = [
  {
    tag: 'XERIV ECOSYSTEM // هندسة البرمجيات والمعرفة',
    line1: 'نصنع برمجيات المؤسسات الذكية',
    line2: 'ونبني البنية التحتية للجيل القادم',
    desc: 'منظومة تقنية متكاملة تجمع تطوير الأنظمة حسب الطلب، الأبحاث الهندسية، والتأهيل المهني المعتمد.',
    ctaLabel: 'اطلب نظاماً مخصصاً',
    ctaRoute: APP_ROUTES.systems
  },
  {
    tag: 'XERIV SYSTEMS // هندسة الحلول المتكاملة',
    line1: 'نحوّل الرؤى المعقدة إلى أنظمة إنتاجية',
    line2: 'تعمل بكفاءة واستقلالية تامة',
    desc: 'تصميم وبناء المنصات الرقمية وبرمجيات الشركات من الفكرة الأولى حتى التشغيل الكامل.',
    ctaLabel: 'استعرض ترسانة Systems',
    ctaRoute: APP_ROUTES.systems
  },
  {
    tag: 'XERIV VAULT & PRIME // التأهيل والاعتماد المهني',
    line1: 'نرتقي بالكفاءات التقنية واللغوية',
    line2: 'عبر مسارات تطبيقية وشهادات موثّقة',
    desc: 'اختبارات تشخيصية دقيقة وشهادات مهنية شاملة في اللغات السبع والبرمجة تعزّز حضورك العالمي.',
    ctaLabel: 'استكشف خزنة Vault',
    ctaRoute: APP_ROUTES.vault
  },
  {
    tag: 'XERIV FORGE & DECKS // المعرفة الهندسية التطبيقية',
    line1: 'نختصر المسافة بين الفكرة والتنفيذ',
    line2: 'بمنهجية هندسية دقيقة ومحتوى رصين',
    desc: 'مخططات بناء مشاريع SaaS، خرائط تنفيذ تقنية، وتفكيك تفاعلي معمّق لكل تجربة.',
    ctaLabel: 'ادخل مختبر Forge',
    ctaRoute: APP_ROUTES.forge
  }
];

/* ============================================================================
2. بيانات احتياطية لمرصد Pulse في حال تعذر الاتصال بالخادم
   ============================================================================ */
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
    category: 'Technical Benchmarks',
    articleTitle: 'مقارنة معمارية شاملة بين قواعد البيانات الموزعة ومحركات التخزين الحديثة',
    articleExcerpt:
      'دراسة تقنية موضوعية بالأرقام لاختيار البنية الأنسب للمنصات عالية الكثافة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  }
];

/* ============================================================================
3. شريط التوجيه السريع للأجنحة الستة (Quick Intent Navigator -> App Routes)
   ============================================================================ */
const QUICK_WINGS_NAV = [
  {
    id: 'wing-systems',
    to: APP_ROUTES.systems,
    label: 'Systems',
    ar: 'برمجيات الشركات',
    icon: Cpu,
    lightHover: 'hover:border-cyan-500 hover:bg-cyan-50/70 hover:shadow-[0_8px_20px_rgba(8,145,178,0.12)]',
    darkHover: 'hover:border-cyan-500/50 hover:bg-cyan-950/30',
    iconColorLight: 'text-cyan-700',
    iconColorDark: 'text-cyan-400'
  },
  {
    id: 'wing-forge',
    to: APP_ROUTES.forge,
    label: 'Forge',
    ar: 'مختبر SaaS والخرائط',
    icon: BookOpen,
    lightHover: 'hover:border-amber-500 hover:bg-amber-50/70 hover:shadow-[0_8px_20px_rgba(217,119,6,0.12)]',
    darkHover: 'hover:border-amber-500/50 hover:bg-amber-950/30',
    iconColorLight: 'text-amber-700',
    iconColorDark: 'text-amber-400'
  },
  {
    id: 'wing-decks',
    to: APP_ROUTES.decks,
    label: 'Decks',
    ar: 'شرح الكاروسيل',
    icon: Layers,
    lightHover: 'hover:border-purple-500 hover:bg-purple-50/70 hover:shadow-[0_8px_20px_rgba(126,34,206,0.12)]',
    darkHover: 'hover:border-purple-500/50 hover:bg-purple-950/30',
    iconColorLight: 'text-purple-700',
    iconColorDark: 'text-purple-400'
  },
  {
    id: 'wing-pulse',
    to: APP_ROUTES.pulse,
    label: 'Pulse',
    ar: 'المقالات التقنية',
    icon: Activity,
    lightHover: 'hover:border-indigo-500 hover:bg-indigo-50/70 hover:shadow-[0_8px_20px_rgba(79,70,229,0.12)]',
    darkHover: 'hover:border-indigo-500/50 hover:bg-indigo-950/30',
    iconColorLight: 'text-indigo-700',
    iconColorDark: 'text-indigo-400'
  },
  {
    id: 'wing-vault',
    to: APP_ROUTES.vault,
    label: 'Vault',
    ar: 'الشهادات المهنية',
    icon: Award,
    lightHover: 'hover:border-emerald-500 hover:bg-emerald-50/70 hover:shadow-[0_8px_20px_rgba(5,150,105,0.12)]',
    darkHover: 'hover:border-emerald-500/50 hover:bg-emerald-950/30',
    iconColorLight: 'text-emerald-700',
    iconColorDark: 'text-emerald-400'
  },
  {
    id: 'wing-prime',
    to: null, // قريباً ضمن صفحة الهبوط (لا يوجد مسار مستقل بعد في App.jsx)
    label: 'Prime',
    ar: 'اختبارات المستوى',
    icon: ShieldCheck,
    soon: true,
    lightHover: 'hover:border-sky-500 hover:bg-sky-50/70 hover:shadow-[0_8px_20px_rgba(2,132,199,0.12)]',
    darkHover: 'hover:border-sky-500/50 hover:bg-sky-950/30',
    iconColorLight: 'text-sky-700',
    iconColorDark: 'text-sky-400'
  }
];

const LandingPage = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // حالة تبديل نصوص الـ Hero
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  // حالة مقالات Pulse
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingPulse, setLoadingPulse] = useState(true);

  // حالة المعاينة التفاعلية لـ Xeriv Prime
  const [primeTab, setPrimeTab] = useState('languages'); // 'languages' | 'coding'
  const [primeEmail, setPrimeEmail] = useState('');
  const [primeSubscribed, setPrimeSubscribed] = useState(false);

  // حالة زر الصعود للأعلى + نسبة التمرير الحية
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // تدوير نصوص الـ Hero كل 5.5 ثوانٍ مع إمكانية الإيقاف عند التمرير
  useEffect(() => {
    if (heroPaused) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_STATEMENTS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused]);

  // مراقبة التمرير بأداء 60fps لتحديث الزر العائم وحلقة التقدم
  useEffect(() => {
    let ticking = false;

    const updateScrollMetrics = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      setShowScrollTop(scrollTop > 400);
      setScrollProgress(progress);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollMetrics);
        ticking = true;
      }
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
              !['crash_course', 'deck', 'business_saas', 'roadmap_steps'].includes(item.contentType)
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

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, []);

  const handlePrimeNotify = (e) => {
    e.preventDefault();
    if (!primeEmail.trim()) return;
    setPrimeSubscribed(true);
    setPrimeEmail('');
  };

  const activeHero = HERO_STATEMENTS[heroIdx];

  // ثوابت حلقة التقدم الدائرية لزر الصعود للأعلى
  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (scrollProgress / 100) * ringCircumference;

  return (
    <div
      className={`flex flex-col min-h-screen transition-colors duration-300 ${
        isLight
          ? 'bg-[#F8FAFC] text-slate-700 selection:bg-cyan-500/20 selection:text-cyan-950'
          : 'bg-[#030712] text-slate-300 selection:bg-cyan-500/30 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. الواجهة الرئيسية السينمائية (Dynamic Linguistic Hero + Video)      */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10 bg-[#030712] ${
          isLight ? 'border-b border-slate-200/90' : ''
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي بوضوح كامل في الوضعين */}
        <XerivDynamicSlot
          slotId="landing_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* أقنعة تباين ناعمة لحماية وضوح النص دون طمس الفيديو */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/75 via-[#030712]/35 to-[#030712]/90 pointer-events-none" />

        {/* المحتوى المركزي المتغير */}
        <div
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto my-auto flex flex-col items-center py-10"
        >
          {/* شارة الجناح النشط */}
          <div
            key={`tag-${heroIdx}`}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-6 animate-fade-in-up"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span
              className="text-[11px] font-mono tracking-wider font-bold"
              style={{ color: '#A5F3FC' }}
            >
              {activeHero.tag}
            </span>
          </div>

          {/* العنوان المتغير */}
          <div
            key={`title-${heroIdx}`}
            className="min-h-[150px] sm:min-h-[165px] flex flex-col justify-center"
          >
            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl lg:text-[3.35rem] font-bold leading-[1.35] mb-5 drop-shadow-[0_4px_26px_rgba(3,7,18,0.95)] transition-all duration-500"
              style={{ color: '#FFFFFF' }}
            >
              {activeHero.line1}
              <span className="block mt-1.5 text-transparent bg-clip-text bg-gradient-to-l from-white via-cyan-200 to-cyan-400">
                {activeHero.line2}
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-[1.85] font-normal drop-shadow-[0_2px_14px_rgba(3,7,18,0.95)]"
              style={{ color: '#F1F5F9' }}
            >
              {activeHero.desc}
            </p>
          </div>

          {/* مؤشرات التبديل اليدوي لصياغات الهوية */}
          <div
            className="flex items-center gap-2 mt-5 mb-8"
            role="tablist"
            aria-label="شرائح التعريف"
          >
            {HERO_STATEMENTS.map((item, index) => (
              <button
                key={item.tag}
                type="button"
                onClick={() => setHeroIdx(index)}
                aria-label={`عرض الصياغة ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer active:scale-90 ${
                  heroIdx === index
                    ? 'w-10 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.85)]'
                    : 'w-2.5 bg-white/35 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          {/* أزرار الإجراء الرئيسية */}
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('ecosystem-router')}
              className="group px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_35px_rgba(34,211,238,0.42)] hover:shadow-[0_12px_35px_rgba(34,211,238,0.6)]"
              style={{ backgroundColor: '#22D3EE', color: '#020617' }}
            >
              <span>استكشف أجنحة XERIV</span>
              <ChevronDown size={17} className="transition-transform group-hover:translate-y-0.5" />
            </button>

            <XerivSmartLink
              to={activeHero.ctaRoute}
              className={`group px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                isLight
                  ? 'bg-white hover:bg-cyan-50 border border-white hover:border-cyan-300 shadow-[0_10px_28px_rgba(3,7,18,0.38)] hover:shadow-[0_14px_34px_rgba(34,211,238,0.28)]'
                  : 'bg-[#030712]/80 hover:bg-[#0B1528] border border-white/25 hover:border-cyan-400/70 backdrop-blur-xl hover:shadow-[0_10px_30px_rgba(34,211,238,0.2)]'
              }`}
              style={{
                backgroundColor: isLight ? '#FFFFFF' : 'rgba(3, 7, 18, 0.82)',
                color: isLight ? '#020617' : '#FFFFFF'
              }}
            >
              <span>{activeHero.ctaLabel}</span>
              <ArrowUpLeft
                size={17}
                className={`transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              />
            </XerivSmartLink>
          </div>
        </div>

        {/* شريط القياس الهندسي السفلي (Telemetry Strip) */}
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 mt-4">
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-4 backdrop-blur-2xl border rounded-3xl p-4 sm:p-5 ${
              isLight
                ? 'bg-white/95 border-white ring-1 ring-inset ring-white shadow-[0_18px_50px_rgba(15,23,42,0.16)]'
                : 'bg-[#030712]/78 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)]'
            }`}
            style={{
              backgroundColor: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(3, 7, 18, 0.78)',
              borderColor: isLight ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <XerivSmartLink
              to={APP_ROUTES.systems}
              className={`border-l pl-4 block group ${isLight ? 'border-slate-200' : 'border-white/10'}`}
            >
              <p
                className="text-[10px] font-mono uppercase tracking-wider font-bold group-hover:underline"
                style={{ color: isLight ? '#0E7490' : '#67E8F9' }}
              >
                SYSTEMS &amp; B2B
              </p>
              <p
                className="text-xl sm:text-2xl font-bold font-mono mt-0.5"
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                &lt; 0.1s
              </p>
              <p className="text-[11px]" style={{ color: isLight ? '#475569' : '#CBD5E1' }}>
                استجابة الأنظمة المؤسسية
              </p>
            </XerivSmartLink>

            <button
              type="button"
              onClick={() => scrollToSection('ecosystem-router')}
              className={`md:border-l md:pl-4 text-right block group cursor-pointer ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <p
                className="text-[10px] font-mono uppercase tracking-wider font-bold group-hover:underline"
                style={{ color: isLight ? '#4338CA' : '#A5B4FC' }}
              >
                ECOSYSTEM WINGS
              </p>
              <p
                className="text-xl sm:text-2xl font-bold font-mono mt-0.5"
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                06
              </p>
              <p className="text-[11px]" style={{ color: isLight ? '#475569' : '#CBD5E1' }}>
                منصات متكاملة في نواة واحدة
              </p>
            </button>

            <XerivSmartLink
              to={APP_ROUTES.vault}
              className={`border-l pl-4 block group ${isLight ? 'border-slate-200' : 'border-white/10'}`}
            >
              <p
                className="text-[10px] font-mono uppercase tracking-wider font-bold group-hover:underline"
                style={{ color: isLight ? '#047857' : '#6EE7B7' }}
              >
                GLOBAL TRACKS
              </p>
              <p
                className="text-xl sm:text-2xl font-bold font-mono mt-0.5"
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                07 + Code
              </p>
              <p className="text-[11px]" style={{ color: isLight ? '#475569' : '#CBD5E1' }}>
                لغات عالمية ومسارات برمجية
              </p>
            </XerivSmartLink>

            <XerivSmartLink to={APP_ROUTES.vault} className="block group">
              <p
                className="text-[10px] font-mono uppercase tracking-wider font-bold group-hover:underline"
                style={{ color: isLight ? '#B45309' : '#FCD34D' }}
              >
                CREDENTIALS
              </p>
              <p
                className="text-xl sm:text-2xl font-bold font-mono mt-0.5"
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                SHA-256
              </p>
              <p className="text-[11px]" style={{ color: isLight ? '#475569' : '#CBD5E1' }}>
                توثيق تشفيري للسيرة الذاتية
              </p>
            </XerivSmartLink>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. بوصلة التوجيه السريع للزوار (Direct App Routes + Section Preview)  */}
      {/* ===================================================================== */}
      <section
        id="ecosystem-router"
        className={`relative py-10 px-6 border-b transition-colors ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-[0_6px_25px_rgba(15,23,42,0.03)]'
            : 'bg-[#050914] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1 shrink-0">
            <span
              className={`text-[11px] font-mono font-bold tracking-widest uppercase ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              ECOSYSTEM NAVIGATOR
            </span>
            <h2 className={`text-base font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
              اختر وجهتك مباشرة داخل منظومة XERIV
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 flex-1">
            {QUICK_WINGS_NAV.map((item) => {
              const Icon = item.icon;
              const baseClasses = `group relative flex flex-col justify-between gap-2 px-3.5 py-2.5 rounded-2xl border text-right transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                isLight
                  ? `bg-slate-50/90 border-slate-200/90 ${item.lightHover}`
                  : `bg-[#091020] border-white/[0.07] ${item.darkHover}`
              }`;

              const innerContent = (
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-mono font-bold ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {item.label}
                      </span>
                      {item.soon && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      )}
                    </div>
                    <p
                      className={`text-[11px] truncate ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}
                    >
                      {item.ar}
                    </p>
                  </div>
                  <Icon
                    size={16}
                    className={`shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 ${
                      isLight ? item.iconColorLight : item.iconColorDark
                    }`}
                  />
                </div>
              );

              if (!item.to) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`${baseClasses} cursor-pointer`}
                  >
                    {innerContent}
                  </button>
                );
              }

              return (
                <div key={item.id} className="relative group">
                  <XerivSmartLink to={item.to} className={`${baseClasses} block`}>
                    {innerContent}
                  </XerivSmartLink>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      scrollToSection(item.id);
                    }}
                    title={`معاينة قسم ${item.label} في الصفحة`}
                    aria-label={`معاينة قسم ${item.label}`}
                    className={`mt-1 w-full text-[10px] font-mono py-0.5 rounded-lg transition-colors cursor-pointer ${
                      isLight
                        ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200/60'
                        : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    معاينة القسم ↓
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. الجناح الأول: XERIV SYSTEMS (/systems - مستقلة بالكامل)             */}
      {/* ===================================================================== */}
      <section
        id="wing-systems"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* المحتوى الاستراتيجي (5 أعمدة) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                01 // XERIV SYSTEMS
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                }`}
              >
                ENTERPRISE B2B
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              هندسة البرمجيات المعقدة والمنصات حسب الطلب
            </h2>

            <p className={`text-sm sm:text-base leading-[1.85] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              نصمم ونبني الأنظمة المؤسسية، المواقع المتقدمة، ومحركات الأتمتة للشركات من الصفر وحتى التشغيل الكامل في بيئات الإنتاج، بمعمارية عالية التحمّل تضمن السرعة وسيادة البيانات.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                'أنظمة ERP ونقاط البيع فائقة السرعة بمعمارية Offline-First',
                'منصات ويب وتطبيقات أعمال مخصصة بالكامل لهوية شركتك',
                'محركات ذكاء اصطناعي وأتمتة مالية وتشغيلية متكاملة'
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    size={17}
                    className={`shrink-0 mt-0.5 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}
                  />
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <XerivSmartLink
                to={APP_ROUTES.systems}
                className={`group px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-cyan-700 hover:bg-cyan-600 shadow-[0_10px_25px_rgba(14,116,144,0.24)] hover:shadow-[0_14px_32px_rgba(14,116,144,0.36)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.3)] hover:shadow-[0_12px_34px_rgba(34,211,238,0.5)]'
                }`}
                style={{ color: isLight ? '#FFFFFF' : '#020617' }}
              >
                <span>استعرض ترسانة الأنظمة</span>
                <ArrowUpLeft
                  size={17}
                  className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </XerivSmartLink>
            </div>
          </div>

          {/* إطار الفيديو الأول: محطة عمل مؤسسية (7 أعمدة) */}
          <div className="lg:col-span-7">
            <XerivSmartLink
              to={APP_ROUTES.systems}
              data-theme="dark"
              className={`block rounded-3xl border overflow-hidden bg-[#060B17] transition-transform duration-300 hover:-translate-y-1 ${
                isLight
                  ? 'border-slate-300/90 shadow-[0_24px_65px_rgba(15,23,42,0.16)]'
                  : 'border-cyan-500/25 shadow-[0_0_60px_rgba(6,182,212,0.12)]'
              }`}
              style={{ backgroundColor: '#060B17' }}
            >
              {/* شريط نافذة النظام */}
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#0A1122] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span
                    className="text-[11px] font-mono mr-3"
                    dir="ltr"
                    style={{ color: '#94A3B8' }}
                  >
                    xeriv.io/systems // production-architecture
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 font-bold"
                  style={{ color: '#67E8F9' }}
                >
                  END-TO-END BUILD
                </span>
              </div>

              {/* حاوية الفيديو 16:9 */}
              <div className="relative aspect-video w-full bg-gradient-to-br from-[#071124] via-[#0B1933] to-[#040812] overflow-hidden">
                <XerivDynamicSlot
                  slotId="landing_systems"
                  className="w-full h-full object-cover"
                />

                {/* شارات قياس سفلية فوق إطار الفيديو */}
                <div
                  className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-[#030712] via-[#030712]/80 to-transparent flex flex-wrap items-center justify-between gap-3 pointer-events-none"
                  dir="ltr"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-mono"
                      style={{ color: '#67E8F9' }}
                    >
                      ERP &amp; POS Core
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-mono"
                      style={{ color: '#F1F5F9' }}
                    >
                      Custom Web &amp; AI
                    </span>
                  </div>
                  <span
                    className="text-[11px] font-mono flex items-center gap-1.5 font-bold"
                    style={{ color: '#34D399' }}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    99.9% SLA READY
                  </span>
                </div>
              </div>
            </XerivSmartLink>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. الجناح الثاني: XERIV FORGE (/forge & /forge/:id)                   */}
      {/* ===================================================================== */}
      <section
        id="wing-forge"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F1F5F9]/85 border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* إطار الفيديو الثاني: شاشة مختبر المخططات (7 أعمدة - معكوسة الاتجاه للتنويع) */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div
              data-theme="dark"
              className={`relative rounded-3xl p-2.5 sm:p-3 border bg-[#080E1C] ${
                isLight
                  ? 'border-amber-300/80 shadow-[0_24px_60px_rgba(217,119,6,0.12)]'
                  : 'border-amber-500/25 shadow-[0_0_60px_rgba(245,158,11,0.11)]'
              }`}
              style={{ backgroundColor: '#080E1C' }}
            >
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-br from-[#161008] via-[#0B1120] to-[#050811] border border-white/10">
                <XerivDynamicSlot
                  slotId="landing_forge"
                  className="w-full h-full object-cover"
                />

                {/* بطاقة عائمة توضح مساري Forge */}
                <div className="absolute top-4 right-4 flex flex-wrap gap-2">
                  <XerivSmartLink
                    to={APP_ROUTES.forge}
                    className="px-3 py-1 rounded-xl bg-black/75 hover:bg-black/90 backdrop-blur-md border border-amber-400/35 text-[11px] font-bold transition"
                    style={{ color: '#FCD34D' }}
                  >
                    مسار خرائط التنفيذ
                  </XerivSmartLink>
                  <XerivSmartLink
                    to={APP_ROUTES.forge}
                    className="px-3 py-1 rounded-xl bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/20 text-[11px] font-bold transition"
                    style={{ color: '#F8FAFC' }}
                  >
                    مسار هندسة أرباح SaaS
                  </XerivSmartLink>
                </div>

                {/* جسر التحويل نحو Vault */}
                <div className="absolute bottom-4 inset-x-4 rounded-2xl bg-[#070B16]/90 backdrop-blur-xl border border-amber-500/30 p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                      <Briefcase size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: '#FFFFFF' }}>
                        هل تبحث عن الاحتراف الكامل وشهادة معتمدة؟
                      </p>
                      <p className="text-[11px]" style={{ color: '#CBD5E1' }}>
                        توسّع من خرائط Forge إلى الشهادات الشاملة في Xeriv Vault
                      </p>
                    </div>
                  </div>
                  <XerivSmartLink
                    to={APP_ROUTES.vault}
                    className="text-xs font-bold shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 transition-all active:scale-95"
                    style={{ color: '#FCD34D' }}
                  >
                    <span>Vault</span>
                    <ArrowUpLeft size={14} />
                  </XerivSmartLink>
                </div>
              </div>
            </div>
          </div>

          {/* المحتوى الاستراتيجي (5 أعمدة) */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                02 // XERIV FORGE
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                }`}
              >
                CRASH COURSES &amp; SAAS
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              خرائط التنفيذ التقنية وهندسة أرباح مشاريع SaaS
            </h2>

            <p className={`text-sm sm:text-base leading-[1.85] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              دورات مكثفة تفكّك كل خريطة طريق نطرحها في منشوراتنا إلى خطوات هندسية دقيقة، وتكشف البنية التجارية والتقنية لبناء منتجات برمجية صغيرة وكبيرة تحقق عوائد مستدامة.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <XerivSmartLink
                to={APP_ROUTES.forge}
                className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-amber-400'
                    : 'bg-[#091020] border-white/[0.07] hover:border-amber-500/40'
                }`}
              >
                <p className={`text-xs font-bold mb-1 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                  خرائط التنفيذ المعمارية ←
                </p>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  شرح تفصيلي لكل مرحلة من مراحل البناء بالأدوات والأكواد التطبيقية.
                </p>
              </XerivSmartLink>
              <XerivSmartLink
                to={APP_ROUTES.forge}
                className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-amber-400'
                    : 'bg-[#091020] border-white/[0.07] hover:border-amber-500/40'
                }`}
              >
                <p className={`text-xs font-bold mb-1 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                  هندسة منتجات SaaS ←
                </p>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  نماذج التسعير، البنية السحابية، وتحويل الفكرة إلى منتج ربحي.
                </p>
              </XerivSmartLink>
            </div>

            <div className="pt-2">
              <XerivSmartLink
                to={APP_ROUTES.forge}
                className={`group px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-amber-600 hover:bg-amber-500 shadow-[0_10px_25px_rgba(217,119,6,0.24)] hover:shadow-[0_14px_32px_rgba(217,119,6,0.36)]'
                    : 'bg-amber-400 hover:bg-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.28)] hover:shadow-[0_12px_34px_rgba(245,158,11,0.45)]'
                }`}
                style={{ color: isLight ? '#FFFFFF' : '#020617' }}
              >
                <span>ادخل إلى مختبر Forge</span>
                <ArrowUpLeft
                  size={17}
                  className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </XerivSmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. الجناح الثالث: XERIV DECKS (/decks & /decks/:slug)                 */}
      {/* ===================================================================== */}
      <section
        id="wing-decks"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* المحتوى الاستراتيجي (5 أعمدة) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-purple-700' : 'text-purple-400'
                }`}
              >
                03 // XERIV DECKS
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                    : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                }`}
              >
                INTERACTIVE STORIES
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              ما وراء الكاروسيل: تفكيك التجارب والقصص خطوة بخطوة
            </h2>

            <p className={`text-sm sm:text-base leading-[1.85] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              كل قصة تقنية أو تجربة نشاركها بإيجاز على إنستغرام تجد هنا امتدادها الكامل: شرائح تفاعلية، كواليس التنفيذ الفعلي، قوالب جاهزة، وتطبيق متدرّج من الصفر حتى الإتقان.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {['شرح كواليس القصص', '6 طبقات تطبيقية', 'قوالب وأدوات جاهزة', 'تتبع التقدم الشخصي'].map(
                (chip) => (
                  <XerivSmartLink
                    key={chip}
                    to={APP_ROUTES.decks}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                      isLight
                        ? 'bg-purple-50/80 hover:bg-purple-100 text-purple-800 border-purple-200'
                        : 'bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 border-purple-800/50'
                    }`}
                  >
                    {chip}
                  </XerivSmartLink>
                )
              )}
            </div>

            <div className="pt-2">
              <XerivSmartLink
                to={APP_ROUTES.decks}
                className={`group px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-purple-700 hover:bg-purple-600 shadow-[0_10px_25px_rgba(126,34,206,0.24)] hover:shadow-[0_14px_32px_rgba(126,34,206,0.36)]'
                    : 'bg-purple-500 hover:bg-purple-400 shadow-[0_0_30px_rgba(168,85,247,0.3)] hover:shadow-[0_12px_34px_rgba(168,85,247,0.45)]'
                }`}
                style={{ color: '#FFFFFF' }}
              >
                <span>تصفح مكتبة Decks</span>
                <ArrowUpLeft
                  size={17}
                  className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </XerivSmartLink>
            </div>
          </div>

          {/* إطار الفيديو الثالث: منصة الشرائح المتراكبة (7 أعمدة) */}
          <div className="lg:col-span-7">
            <XerivSmartLink
              to={APP_ROUTES.decks}
              className="block relative mx-auto max-w-2xl pt-4 pb-4 transition-transform duration-300 hover:-translate-y-1"
            >
              {/* بطاقتان خلفيتان توحيان بتراكم شرائح الكاروسيل */}
              <div
                className={`hidden sm:block absolute inset-x-8 top-0 h-full rounded-3xl border transition-colors ${
                  isLight
                    ? 'bg-purple-100/60 border-purple-200/80'
                    : 'bg-purple-950/25 border-purple-500/20'
                }`}
              />
              <div
                className={`hidden sm:block absolute inset-x-4 top-2 h-full rounded-3xl border transition-colors ${
                  isLight
                    ? 'bg-purple-50/90 border-purple-200'
                    : 'bg-[#0C0A1F] border-purple-500/25'
                }`}
              />

              {/* البطاقة الأمامية الحاضنة للفيديو */}
              <div
                data-theme="dark"
                className="relative rounded-3xl overflow-hidden bg-[#080714] border border-purple-500/35 shadow-[0_25px_65px_rgba(88,28,135,0.25)]"
                style={{ backgroundColor: '#080714' }}
              >
                <div className="relative aspect-[16/10] w-full bg-gradient-to-br from-[#160D2E] via-[#0B0F1E] to-[#050711]">
                  <XerivDynamicSlot
                    slotId="landing_decks"
                    className="w-full h-full object-cover"
                  />

                  {/* شريط شرائح القصة */}
                  <div className="absolute top-4 inset-x-4 flex items-center gap-1.5 pointer-events-none">
                    <span className="h-1 flex-1 rounded-full bg-purple-400" />
                    <span className="h-1 flex-1 rounded-full bg-purple-400/60" />
                    <span className="h-1 flex-1 rounded-full bg-white/25" />
                    <span className="h-1 flex-1 rounded-full bg-white/25" />
                  </div>

                  <div className="absolute bottom-4 right-4 left-4 flex items-center justify-between gap-2 pointer-events-none">
                    <span
                      className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-purple-400/30 text-xs font-bold"
                      style={{ color: '#FFFFFF' }}
                    >
                      من منشور إنستغرام إلى وحدة تطبيقية متكاملة
                    </span>
                    <span
                      className="text-[11px] font-mono bg-black/75 px-2.5 py-1 rounded-lg border border-white/15 shrink-0 font-bold"
                      style={{ color: '#E9D5FF' }}
                    >
                      06 LAYERS
                    </span>
                  </div>
                </div>
              </div>
            </XerivSmartLink>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. الجناح الرابع: XERIV PULSE (/pulse & /article/:id)                 */}
      {/* ===================================================================== */}
      <section
        id="wing-pulse"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F1F5F9]/85 border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-12">
          {/* رأس القسم */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2">
                <span
                  className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                    isLight ? 'text-indigo-700' : 'text-indigo-400'
                  }`}
                >
                  04 // XERIV PULSE
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                  }`}
                >
                  OPEN TECHNICAL RESEARCH
                </span>
              </div>
              <h2
                className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                المرصد التقني والمقارنات الهندسية المجانية
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                مقالات بحثية رصينة ومقارنات تقنية معمّقة تُثري معرفتك الهندسية مجاناً وبأسلوب تحريري احترافي.
              </p>
            </div>

            <XerivSmartLink
              to={APP_ROUTES.pulse}
              className={`group inline-flex items-center gap-2 text-sm font-bold border px-5 py-3 rounded-2xl w-fit transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                isLight
                  ? 'bg-indigo-600 hover:bg-indigo-500 border-indigo-600 shadow-[0_10px_25px_rgba(79,70,229,0.22)] hover:shadow-[0_14px_32px_rgba(79,70,229,0.34)]'
                  : 'text-indigo-300 hover:text-white bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-500/35'
              }`}
              style={{ color: isLight ? '#FFFFFF' : undefined }}
            >
              <span>تصفح جميع المقالات</span>
              <ArrowUpLeft
                size={16}
                className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </XerivSmartLink>
          </div>

          {/* إطار الفيديو الرابع: شريط عرض سينمائي بانورامي فوق المقالات */}
          <XerivSmartLink
            to={APP_ROUTES.pulse}
            data-theme="dark"
            className={`block relative rounded-3xl overflow-hidden border bg-[#070B1A] transition-transform duration-300 hover:-translate-y-0.5 ${
              isLight
                ? 'border-indigo-200 shadow-[0_20px_55px_rgba(79,70,229,0.12)]'
                : 'border-indigo-500/25 shadow-[0_0_55px_rgba(99,102,241,0.12)]'
            }`}
            style={{ backgroundColor: '#070B1A' }}
          >
            <div className="relative aspect-[16/9] md:aspect-[21/7] w-full bg-gradient-to-r from-[#0B1026] via-[#111936] to-[#070B1A]">
              <XerivDynamicSlot
                slotId="landing_pulse"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 sm:bottom-6 inset-x-5 sm:inset-x-8 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
                  <span className="text-xs sm:text-sm font-bold" style={{ color: '#FFFFFF' }}>
                    مقارنات تقنية • تفكيك معماري • أبحاث هندسية مفتوحة للجميع
                  </span>
                </div>
                <span
                  className="text-[11px] font-mono bg-black/65 px-3 py-1 rounded-full border border-indigo-400/30 font-bold"
                  style={{ color: '#C7D2FE' }}
                >
                  FREE KNOWLEDGE BASE
                </span>
              </div>
            </div>
          </XerivSmartLink>

          {/* بطاقات أحدث 3 مقالات من الخادم (مربوطة حسب contentType بـ App.jsx) */}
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
                <XerivSmartLink
                  key={art._id}
                  to={resolveContentRoute(art)}
                  className={`group border rounded-3xl p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 active:scale-[0.99] ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.12)]'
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
                        {art.category || 'تقنية وهندسة'}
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
                    <span>اقرأ التحليل الكامل</span>
                    <ArrowUpLeft
                      size={16}
                      className="group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </div>
                </XerivSmartLink>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. الجناح الخامس: XERIV VAULT (/vault)                                */}
      {/* ===================================================================== */}
      <section
        id="wing-vault"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* إطار الفيديو الخامس: خزنة الاعتماد التشفيرية (7 أعمدة) */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <XerivSmartLink
              to={APP_ROUTES.vault}
              data-theme="dark"
              className={`block rounded-3xl border overflow-hidden bg-[#050D11] transition-transform duration-300 hover:-translate-y-1 ${
                isLight
                  ? 'border-emerald-300/90 shadow-[0_24px_65px_rgba(5,150,105,0.14)]'
                  : 'border-emerald-500/30 shadow-[0_0_65px_rgba(16,185,129,0.13)]'
              }`}
              style={{ backgroundColor: '#050D11' }}
            >
              {/* رأس الخزنة التشفيرية */}
              <div className="px-5 py-3.5 bg-[#08151B] border-b border-emerald-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2" style={{ color: '#34D399' }}>
                  <Lock size={14} />
                  <span className="text-[11px] font-mono font-bold tracking-wider">
                    XERIV VAULT // VERIFIED CREDENTIAL SANCTUARY
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-bold"
                  style={{ color: '#6EE7B7' }}
                >
                  CV-READY PROOF
                </span>
              </div>

              <div className="relative aspect-video w-full bg-gradient-to-br from-[#061A17] via-[#091522] to-[#04090D]">
                <XerivDynamicSlot
                  slotId="landing_vault"
                  className="w-full h-full object-cover"
                />

                {/* بطاقة نموذج شهادة مهنية عائمة */}
                <div className="absolute bottom-4 inset-x-4 rounded-2xl bg-[#040C10]/90 backdrop-blur-xl border border-emerald-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pointer-events-none">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <Award size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: '#FFFFFF' }}>
                        شهادة مهنية شاملة موثّقة بالمهارات والمشاريع المنجزة
                      </p>
                      <p
                        className="text-[11px] font-mono mt-0.5"
                        dir="ltr"
                        style={{ color: '#6EE7B7' }}
                      >
                        HASH: SHA256 • 7 WORLD LANGUAGES • SOFTWARE ENGINEERING
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </XerivSmartLink>
          </div>

          {/* المحتوى الاستراتيجي (5 أعمدة) */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                05 // XERIV VAULT
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                PROFESSIONAL ACADEMY
              </span>
            </div>

            <h2
              className={`heading-xeriv text-2xl sm:text-3xl md:text-4xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              شهادات مهنية عالمية تُرافقك من الصفر حتى الاحتراف
            </h2>

            <p className={`text-sm sm:text-base leading-[1.85] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              أكاديمية تأهيل احترافية شاملة تجمع عشرات الدروس والكراش كورسات المترابطة ضمن مسار واحد في{' '}
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>اللغات السبع العالمية</strong>،{' '}
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>لغات البرمجة</strong>، وبناء{' '}
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>المشاريع الإنتاجية</strong>، وتُتوّج بشهادة موثّقة تفصّل كل ما أتقنته لتعزيز سيرتك الذاتية.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <XerivSmartLink
                to={APP_ROUTES.vault}
                className={`p-4 rounded-2xl border flex items-start gap-3 transition-all hover:-translate-y-0.5 ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-emerald-400'
                    : 'bg-[#080E1C] border-white/[0.07] hover:border-emerald-500/40'
                }`}
              >
                <Globe
                  size={18}
                  className={`shrink-0 mt-0.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                />
                <div>
                  <p className={`text-xs font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    اللغات السبع العالمية
                  </p>
                  <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مسارات إتقان متدرجة بشهادات مستوى معتمدة.
                  </p>
                </div>
              </XerivSmartLink>

              <XerivSmartLink
                to={APP_ROUTES.vault}
                className={`p-4 rounded-2xl border flex items-start gap-3 transition-all hover:-translate-y-0.5 ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-emerald-400'
                    : 'bg-[#080E1C] border-white/[0.07] hover:border-emerald-500/40'
                }`}
              >
                <GraduationCap
                  size={18}
                  className={`shrink-0 mt-0.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                />
                <div>
                  <p className={`text-xs font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    البرمجة والمشاريع
                  </p>
                  <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    سجل إنجازات موثّق ببصمة SHA-256 للشركات.
                  </p>
                </div>
              </XerivSmartLink>
            </div>

            <div className="pt-2">
              <XerivSmartLink
                to={APP_ROUTES.vault}
                className={`group px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-emerald-700 hover:bg-emerald-600 shadow-[0_10px_25px_rgba(4,120,87,0.24)] hover:shadow-[0_14px_32px_rgba(4,120,87,0.36)]'
                    : 'bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.28)] hover:shadow-[0_12px_34px_rgba(16,185,129,0.45)]'
                }`}
                style={{ color: isLight ? '#FFFFFF' : '#020617' }}
              >
                <span>استكشف خزنة الاعتمادات</span>
                <ArrowUpLeft
                  size={17}
                  className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </XerivSmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 8. الجناح السادس: XERIV PRIME (مختبر التقييم -> يرشّح مسارات /vault)  */}
      {/* ===================================================================== */}
      <section
        id="wing-prime"
        className={`relative py-24 px-6 border-b transition-colors ${
          isLight ? 'bg-[#F1F5F9]/85 border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto">
          <div
            className={`rounded-[2rem] border p-8 sm:p-10 lg:p-12 relative overflow-hidden ${
              isLight
                ? 'bg-white border-sky-200/90 shadow-[0_24px_65px_rgba(2,132,199,0.08)]'
                : 'bg-[#070D1B] border-sky-500/25 shadow-[0_0_70px_rgba(14,165,233,0.1)]'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* المحتوى والمحاكي المصغّر (6 أعمدة) */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                      isLight ? 'text-sky-700' : 'text-sky-400'
                    }`}
                  >
                    06 // XERIV PRIME
                  </span>
                  <span
                    className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase border ${
                      isLight
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    COMING SOON • Q2 RELEASE
                  </span>
                </div>

                <h2
                  className={`heading-xeriv text-2xl sm:text-3xl font-bold leading-snug ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  اختبارات تحديد المستوى الاحترافية والمحاكيات التطبيقية
                </h2>

                <p className={`text-sm leading-[1.85] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  منصة تشخيص ذكية تقيس مستواك الفعلي في{' '}
                  <strong className={isLight ? 'text-slate-900' : 'text-white'}>اللغات الأجنبية</strong> و
                  <strong className={isLight ? 'text-slate-900' : 'text-white'}>لغات البرمجة</strong>، تحدّد بدقة ما ينقصك، وترشّح لك الشهادة المهنية الأنسب في{' '}
                  <XerivSmartLink
                    to={APP_ROUTES.vault}
                    className={`font-bold underline ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                  >
                    Xeriv Vault
                  </XerivSmartLink>{' '}
                  مع محاكيات مجانية للتدريب العملي.
                </p>

                {/* معاينة تفاعلية مصغرة لنتيجة التشخيص */}
                <div
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1224] border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}
                    >
                      LIVE DIAGNOSTIC PREVIEW
                    </span>
                    <div
                      className={`inline-flex rounded-xl p-1 border ${
                        isLight
                          ? 'bg-slate-200/80 border-slate-300/80'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPrimeTab('languages')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                          primeTab === 'languages'
                            ? isLight
                              ? 'bg-sky-700 shadow-sm'
                              : 'bg-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                            : isLight
                            ? 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        style={{
                          color:
                            primeTab === 'languages'
                              ? isLight
                                ? '#FFFFFF'
                                : '#020617'
                              : undefined
                        }}
                      >
                        اللغات الأجنبية
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrimeTab('coding')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                          primeTab === 'coding'
                            ? isLight
                              ? 'bg-sky-700 shadow-sm'
                              : 'bg-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                            : isLight
                            ? 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        style={{
                          color:
                            primeTab === 'coding'
                              ? isLight
                                ? '#FFFFFF'
                                : '#020617'
                              : undefined
                        }}
                      >
                        البرمجة والمحاكيات
                      </button>
                    </div>
                  </div>

                  {primeTab === 'languages' ? (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                          النتيجة التشخيصية:
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            isLight ? 'text-sky-700' : 'text-sky-400'
                          }`}
                        >
                          CEFR B2 • Upper-Intermediate (82%)
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                          نقاط التحسين المطلوبة:
                        </span>
                        <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>
                          الصياغة الأكاديمية والمحادثة المهنية
                        </span>
                      </div>
                      <div
                        className={`pt-2 border-t flex items-center justify-between gap-2 ${
                          isLight ? 'border-slate-200' : 'border-white/10'
                        }`}
                      >
                        <span
                          className={`font-bold ${
                            isLight ? 'text-emerald-700' : 'text-emerald-400'
                          }`}
                        >
                          الشهادة المقترحة في Vault:
                        </span>
                        <XerivSmartLink
                          to={APP_ROUTES.vault}
                          className={`font-mono text-[11px] px-2.5 py-0.5 rounded font-bold border inline-flex items-center gap-1 transition-colors ${
                            isLight
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          <span>XRV-LANG-PRO-C1</span>
                          <ArrowUpLeft size={12} />
                        </XerivSmartLink>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                          النتيجة التشخيصية:
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            isLight ? 'text-sky-700' : 'text-sky-400'
                          }`}
                        >
                          Full-Stack Architect • Level 04 (88%)
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                          نقاط التحسين المطلوبة:
                        </span>
                        <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>
                          تحسين استعلامات قواعد البيانات الموزعة
                        </span>
                      </div>
                      <div
                        className={`pt-2 border-t flex items-center justify-between gap-2 ${
                          isLight ? 'border-slate-200' : 'border-white/10'
                        }`}
                      >
                        <span
                          className={`font-bold ${
                            isLight ? 'text-emerald-700' : 'text-emerald-400'
                          }`}
                        >
                          الشهادة المقترحة في Vault:
                        </span>
                        <XerivSmartLink
                          to={APP_ROUTES.vault}
                          className={`font-mono text-[11px] px-2.5 py-0.5 rounded font-bold border inline-flex items-center gap-1 transition-colors ${
                            isLight
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          <span>XRV-SYS-ENG-02</span>
                          <ArrowUpLeft size={12} />
                        </XerivSmartLink>
                      </div>
                    </div>
                  )}
                </div>

                {/* تسجيل الإشعار عند الإطلاق */}
                {primeSubscribed ? (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                      isLight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <CheckCircle2 size={16} />
                    <span>تم تسجيل بريدك بنجاح في قائمة الوصول المبكر لمنصة Xeriv Prime.</span>
                  </div>
                ) : (
                  <form onSubmit={handlePrimeNotify} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={primeEmail}
                      onChange={(e) => setPrimeEmail(e.target.value)}
                      placeholder="أدخل بريدك الإلكتروني لحجز الوصول المبكر..."
                      className={`flex-1 px-4 py-3 rounded-2xl border text-xs outline-none transition-colors ${
                        isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white'
                          : 'bg-[#0B1224] border-white/15 text-white placeholder:text-slate-500 focus:border-sky-400'
                      }`}
                    />
                    <button
                      type="submit"
                      className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer ${
                        isLight
                          ? 'bg-sky-700 hover:bg-sky-600 shadow-[0_10px_24px_rgba(3,105,161,0.25)] hover:shadow-[0_14px_30px_rgba(3,105,161,0.36)]'
                          : 'bg-sky-400 hover:bg-sky-300 shadow-[0_0_25px_rgba(56,189,248,0.3)]'
                      }`}
                      style={{ color: isLight ? '#FFFFFF' : '#020617' }}
                    >
                      أعلمني عند الإطلاق
                    </button>
                  </form>
                )}
              </div>

              {/* إطار الفيديو السادس: شاشة مختبر Prime والمحاكيات (6 أعمدة) */}
              <div className="lg:col-span-6">
                <div
                  data-theme="dark"
                  className="relative rounded-3xl overflow-hidden border border-sky-500/30 bg-[#050A14] shadow-[0_25px_65px_rgba(2,132,199,0.18)]"
                  style={{ backgroundColor: '#050A14' }}
                >
                  <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#071929] via-[#0B1326] to-[#040710]">
                    <XerivDynamicSlot
                      slotId="landing_prime"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 right-4 flex items-center gap-2 pointer-events-none">
                      <span
                        className="px-3 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-sky-400/30 text-[11px] font-mono font-bold flex items-center gap-1.5"
                        style={{ color: '#7DD3FC' }}
                      >
                        <Sliders size={13} />
                        ADAPTIVE SKILL ENGINE
                      </span>
                    </div>
                    <div className="absolute bottom-4 inset-x-4 rounded-2xl bg-black/80 backdrop-blur-md border border-white/15 p-3.5 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="text-xs font-bold" style={{ color: '#FFFFFF' }}>
                        محاكيات تفاعلية مجانية + تقييم مستوى شامل
                      </span>
                      <Target size={16} className="text-sky-400 shrink-0" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 9. الفلسفة الهندسية وطبقات النظام (Architecture + Topology Terminal)    */}
      {/* ===================================================================== */}
      <section
        className={`relative py-24 px-6 border-b overflow-hidden transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-2.5">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                07 // ENGINEERING STANDARDS
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                معايير هندسية مصممة للاستمرارية والأداء
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                نعتمد بنية معيارية صارمة تضمن سرعة التنفيذ، حماية البيانات، وقابلية التوسع دون تعقيد.
              </p>
            </div>

            <div className="space-y-4">
              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                      : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                  }`}
                >
                  <Server size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    معمارية Offline-First عالية التحمّل
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    عمل محلي فوري مع مزامنة لحظية مشفرة تضمن عدم توقف العمليات المالية والتشغيلية.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                  }`}
                >
                  <Sparkles size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    ذكاء اصطناعي مدمج في النواة
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    محركات تحليل وأتمتة ذكية تختصر المهام المعقدة وتدعم اتخاذ القرار بدقة.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}
                >
                  <Code2 size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    من المخطط الهندسي إلى الاعتماد المهني
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مسارات تطبيقية مرتبطة ببنية مشاريع حقيقية وشهادات موثّقة ترفع القيمة المهنية.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              data-theme="dark"
              className={`bg-[#070B16] border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden ${
                isLight
                  ? 'shadow-[0_25px_60px_rgba(15,23,42,0.16)]'
                  : 'shadow-[0_25px_70px_rgba(0,0,0,0.75)]'
              }`}
              style={{ backgroundColor: '#070B16', borderColor: '#1E293B' }}
            >
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span
                  className="text-xs font-mono"
                  dir="ltr"
                  style={{ color: '#94A3B8' }}
                >
                  xeriv-core // system-topology.json
                </span>
              </div>

              <div className="space-y-4 font-mono text-xs" dir="ltr">
                {/* طبقة Systems مستقلة بالكامل */}
                <XerivSmartLink
                  to={APP_ROUTES.systems}
                  className="block bg-[#0B1120] hover:bg-[#0F172A] border border-slate-800/90 hover:border-cyan-500/40 rounded-2xl p-4 space-y-2 transition-colors"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between" style={{ color: '#22D3EE' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Terminal size={14} /> LAYER 01: ENTERPRISE SYSTEMS
                    </span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded font-bold"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}
                    >
                      /systems
                    </span>
                  </div>
                  <p style={{ color: '#94A3B8' }}>
                    Custom Platforms • ERP &amp; POS • Offline-First • RBAC Security
                  </p>
                </XerivSmartLink>

                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between" style={{ color: '#818CF8' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Zap size={14} /> LAYER 02: PULSE, FORGE &amp; DECKS
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold">
                      <XerivSmartLink to={APP_ROUTES.pulse} className="hover:underline" style={{ color: '#A5B4FC' }}>
                        /pulse
                      </XerivSmartLink>
                      <span>•</span>
                      <XerivSmartLink to={APP_ROUTES.forge} className="hover:underline" style={{ color: '#FCD34D' }}>
                        /forge
                      </XerivSmartLink>
                      <span>•</span>
                      <XerivSmartLink to={APP_ROUTES.decks} className="hover:underline" style={{ color: '#E9D5FF' }}>
                        /decks
                      </XerivSmartLink>
                    </div>
                  </div>
                  <p style={{ color: '#94A3B8' }}>
                    Open Research • SaaS Crash Courses • Interactive Carousel Stories
                  </p>
                </div>

                <XerivSmartLink
                  to={APP_ROUTES.vault}
                  className="block bg-[#0B1120] hover:bg-[#0F172A] border border-slate-800/90 hover:border-emerald-500/40 rounded-2xl p-4 space-y-2 transition-colors"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between" style={{ color: '#34D399' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Compass size={14} /> LAYER 03: VAULT &amp; PRIME
                    </span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded font-bold"
                      style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)', color: '#22D3EE' }}
                    >
                      /vault
                    </span>
                  </div>
                  <p style={{ color: '#94A3B8' }}>
                    7 World Languages • Coding Certifications • SHA-256 Proof • Skill Audits
                  </p>
                </XerivSmartLink>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-1.5" style={{ color: '#94A3B8' }}>
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  جميع الوحدات مترابطة ومؤمّنة بالكامل
                </span>
                <XerivSmartLink
                  to={APP_ROUTES.auth}
                  className="font-bold hover:underline"
                  style={{ color: '#22D3EE' }}
                >
                  افتح حسابك ←
                </XerivSmartLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 10. دعوة الانضمام النهائية (/auth, /vault)                            */}
      {/* ===================================================================== */}
      <section
        className={`relative py-24 px-6 transition-colors ${
          isLight ? 'bg-[#F1F5F9]/70' : 'bg-[#030712]'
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
                JOIN XERIV
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                ابدأ رحلتك الهندسية أو ابنِ نظام شركتك اليوم
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                سواء كنت تبحث عن نظام برمجي متكامل لأعمالك، أو شهادة مهنية تعزّز مسارك، فإن منظومة XERIV تضع الأدوات الاحترافية بين يديك.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 shrink-0 w-full lg:w-auto justify-center">
              <XerivSmartLink
                to={APP_ROUTES.auth}
                className={`group w-full sm:w-auto font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-cyan-700 hover:bg-cyan-600 shadow-[0_12px_28px_rgba(14,116,144,0.28)] hover:shadow-[0_16px_34px_rgba(14,116,144,0.4)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_12px_34px_rgba(34,211,238,0.5)]'
                }`}
                style={{
                  backgroundColor: isLight ? '#0E7490' : '#22D3EE',
                  color: isLight ? '#FFFFFF' : '#020617'
                }}
              >
                <span>إنشاء حساب مجاني</span>
                <ArrowUpLeft
                  size={17}
                  className="transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </XerivSmartLink>
              <XerivSmartLink
                to={APP_ROUTES.vault}
                className={`w-full sm:w-auto border font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                  isLight
                    ? 'bg-white hover:bg-cyan-50/80 border-slate-300 hover:border-cyan-500 shadow-sm hover:shadow-[0_10px_24px_rgba(8,145,178,0.12)]'
                    : 'bg-slate-950 hover:bg-slate-900 border-slate-700 hover:border-cyan-400/50'
                }`}
                style={{ color: isLight ? '#0F172A' : '#E2E8F0' }}
              >
                <span>تصفح الشهادات المهنية</span>
              </XerivSmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 11. زر الصعود الاحترافي للأعلى مع حلقة التقدم الدائرية                */}
      {/* ===================================================================== */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="العودة إلى أعلى الصفحة"
        title="العودة إلى أعلى الصفحة"
        className={`group fixed bottom-6 left-6 z-40 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-xl transition-all duration-300 cursor-pointer active:scale-90 ${
          showScrollTop
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
        } ${
          isLight
            ? 'bg-white/95 hover:bg-cyan-50 text-slate-900 border border-slate-200/90 shadow-[0_12px_30px_rgba(15,23,42,0.16)] hover:shadow-[0_16px_36px_rgba(8,145,178,0.24)]'
            : 'bg-[#081022]/90 hover:bg-[#0D1A36] text-white border border-cyan-500/30 shadow-[0_12px_35px_rgba(0,0,0,0.75)] hover:shadow-[0_0_25px_rgba(34,211,238,0.35)]'
        }`}
      >
        {/* حلقة SVG دائرية توضّح نسبة النزول في الصفحة */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke={isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(255, 255, 255, 0.08)'}
            strokeWidth="2.5"
          />
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke={isLight ? '#0E7490' : '#22D3EE'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringDashOffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>

        <ArrowUp
          size={18}
          className={`relative z-10 transition-transform duration-200 group-hover:-translate-y-0.5 ${
            isLight ? 'text-cyan-700' : 'text-cyan-400'
          }`}
        />
      </button>
    </div>
  );
};

export default LandingPage;