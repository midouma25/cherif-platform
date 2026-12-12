import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  Clock,
  ArrowUpLeft,
  Layers,
  Loader2,
  Briefcase,
  Terminal,
  Award,
  Search,
  Code2,
  Rocket,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const MEDIA_BASE = API_URL.replace(/\/api\/?$/, '');

const BLUEPRINT_SIMULATOR_MODES = [
  {
    id: 'saas',
    tab: 'SaaS Kernel',
    file: 'saas-revenue-blueprint.ts',
    badge: 'REVENUE ENGINE',
    stack: ['Next.js / React', 'Node.js + Prisma', 'Stripe / Billing', 'RBAC Multi-Tenant'],
    timeToShip: '14 Days to Production',
    monetization: 'B2B Recurring ($49–$299/mo)',
    deliverables: [
      'هيكل قاعدة بيانات متعدد المستأجرين مع عزل كامل',
      'بوابة اشتراكات وفوترة آلية مع إدارة التراخيص',
      'لوحة تحكم تحليلات الإيرادات (MRR / Churn)'
    ]
  },
  {
    id: 'agent',
    tab: 'AI Agent',
    file: 'autonomous-agent-loop.js',
    badge: 'HYBRID AI PIPELINE',
    stack: ['ModelRouter', 'Tool Calling', 'Vector Memory', 'Verification Gate'],
    timeToShip: '7 Days to Production',
    monetization: 'Automation Retainers ($1,500+)',
    deliverables: [
      'موجه نماذج هجين (Local Ollama + Cloud APIs)',
      'ذاكرة سياقية طويلة المدى مع استرجاع دلالي',
      'بوابة تحقق من جودة المخرجات ومنع الهلوسة'
    ]
  },
  {
    id: 'erp',
    tab: 'Local-First ERP',
    file: 'offline-ledger-sync.ts',
    badge: 'HIGH-SPEED POS',
    stack: ['Electron / React', 'SQLite WAL', 'Delta Sync', 'Decimal Precision'],
    timeToShip: '21 Days to Production',
    monetization: 'Per-Branch Commercial Licensing',
    deliverables: [
      'محرك قيود مالية ومخزنية بدقة عشرية صارمة',
      'عمل محلي فوري (0.1s) دون الحاجة للإنترنت',
      'مزامنة تفاضلية مشفرة عند عودة الاتصال'
    ]
  }
];

const resolveCourseCover = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  return `${MEDIA_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CourseCardVisual = ({ course, bp, isSaas, modulesCount, isLight }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = resolveCourseCover(bp.coverImage || course.coverImage || course.heroImage);

  if (coverUrl && !imgFailed) {
    return (
      <div
        className={`relative w-full aspect-video rounded-2xl overflow-hidden border ${
          isLight ? 'border-slate-200 bg-slate-100' : 'border-white/[0.08] bg-[#04070F]'
        }`}
      >
        <img
          src={coverUrl}
          alt={bp.courseTitle || course.articleTitle}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
            isLight ? 'from-slate-900/50 opacity-60' : 'from-[#080E1C] opacity-80'
          }`}
        />
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md border ${
            isSaas
              ? 'bg-amber-950/85 text-amber-300 border-amber-500/40'
              : 'bg-emerald-950/85 text-emerald-300 border-emerald-500/40'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-video rounded-2xl overflow-hidden border p-4 flex flex-col justify-between select-none ${
        isLight
          ? 'border-slate-200 bg-gradient-to-br from-slate-100 via-white to-amber-50/50'
          : 'border-white/[0.07] bg-gradient-to-br from-[#0B1222] via-[#060B16] to-[#03060D]'
      }`}
    >
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: isSaas
            ? 'linear-gradient(to right, rgba(217,119,6,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,119,6,0.16) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(5,150,105,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(5,150,105,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
            isSaas
              ? isLight
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : isLight
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>

        <span
          dir="ltr"
          className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
            isLight
              ? 'text-slate-700 bg-white border-slate-200'
              : 'text-slate-400 bg-slate-950/80 border-white/10'
          }`}
        >
          {modulesCount} MODULES
        </span>
      </div>

      <div
        className={`relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t ${
          isLight ? 'border-slate-200' : 'border-white/[0.06]'
        }`}
        dir="ltr"
      >
        <span>XERIV // BLUEPRINT_LAB</span>
        <span
          className={`font-bold ${
            isSaas
              ? isLight
                ? 'text-amber-700'
                : 'text-amber-400'
              : isLight
                ? 'text-emerald-700'
                : 'text-emerald-400'
          }`}
        >
          ● PRODUCTION READY
        </span>
      </div>
    </div>
  );
};

const Forge = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBlueprintIdx, setActiveBlueprintIdx] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest?contentType=crash_course`);
        if (isMounted && res.data?.success) {
          const crashCourses = (res.data.data || []).filter(
            (item) =>
              item.contentType === 'crash_course' ||
              item.studioType === 'business_saas' ||
              item.studioType === 'roadmap_steps'
          );
          setCourses(crashCourses);
        }
      } catch (error) {
        console.error('Error fetching crash courses:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesTrack = activeTrack === 'all' || c.studioType === activeTrack;
      if (!matchesTrack) return false;
      if (!q) return true;

      const bp = c.courseBlueprint || {};
      const haystack = [
        bp.courseTitle,
        bp.courseSubtitle,
        c.articleTitle,
        c.articleExcerpt,
        c.authorName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [courses, activeTrack, searchQuery]);

  const currentBlueprint = BLUEPRINT_SIMULATOR_MODES[activeBlueprintIdx];

  const handleSelectTrackAndScroll = (track) => {
    setActiveTrack(track);
    document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. الواجهة الهندسية المنقسمة + طرفية المخططات                         */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 border-b ${
          isLight ? 'border-slate-200' : 'border-white/[0.07]'
        }`}
      >
        {/* الفيديو الخلفي الحي بوضوح كامل في كلا الوضعين */}
        <XerivDynamicSlot
          slotId="forge_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-95 contrast-[1.06] saturate-[1.1]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* أقنعة حواف موجهة تحفظ صفاء الفيديو */}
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
          {/* العمود الأيمن (6 أعمدة) */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl ${
                isLight
                  ? 'bg-white/90 border-slate-300 text-amber-800 shadow-sm'
                  : 'bg-[#030712]/65 border-amber-400/40 text-amber-300'
              }`}
            >
              <GraduationCap size={15} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
              <span>XERIV FORGE // PRODUCT BUILD LABS</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
            >
              من المخطط الهندسي الخام
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-amber-700 to-emerald-700'
                    : 'from-white via-amber-200 to-emerald-400'
                }`}
              >
                إلى منتج برمجي جاهز للإطلاق والربح
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg leading-[1.8] ${
                isLight
                  ? 'text-slate-800 font-medium bg-white/75 backdrop-blur-md p-4 rounded-2xl border border-white/90 shadow-sm'
                  : 'text-slate-200/95 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
            >
              مختبر بناء مكثّف يزوّدك بالنواة البرمجية الجاهزة، نماذج التسعير، وهندسة النشر لإطلاق منصات SaaS ووكلاء ذكاء اصطناعي
            </p>

            {/* بطاقتا المسارين الرئيسيين */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('business_saas')}
                className={`text-right p-4 rounded-2xl backdrop-blur-xl border transition-all group cursor-pointer ${
                  isLight
                    ? 'bg-white/90 hover:bg-white border-amber-300 hover:border-amber-500 shadow-sm'
                    : 'bg-[#050A15]/68 hover:bg-[#081022]/85 border-amber-400/35 hover:border-amber-300 shadow-[0_12px_35px_rgba(0,0,0,0.45)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Briefcase size={18} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
                  <ArrowUpLeft
                    size={15}
                    className={`transition-colors ${
                      isLight
                        ? 'text-slate-400 group-hover:text-amber-700'
                        : 'text-slate-300 group-hover:text-amber-300'
                    }`}
                  />
                </div>
                <p className={`text-sm font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  هندسة الأرباح والـ SaaS
                </p>
                <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-300/90'}`}>
                  بناء منتجات قابلة للتسويق والاشتراك
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('roadmap_steps')}
                className={`text-right p-4 rounded-2xl backdrop-blur-xl border transition-all group cursor-pointer ${
                  isLight
                    ? 'bg-white/90 hover:bg-white border-emerald-300 hover:border-emerald-500 shadow-sm'
                    : 'bg-[#050A15]/68 hover:bg-[#081022]/85 border-emerald-400/35 hover:border-emerald-300 shadow-[0_12px_35px_rgba(0,0,0,0.45)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Terminal size={18} className={isLight ? 'text-emerald-700' : 'text-emerald-400'} />
                  <ArrowUpLeft
                    size={15}
                    className={`transition-colors ${
                      isLight
                        ? 'text-slate-400 group-hover:text-emerald-700'
                        : 'text-slate-300 group-hover:text-emerald-300'
                    }`}
                  />
                </div>
                <p className={`text-sm font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  خرائط التنفيذ التقنية
                </p>
                <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-300/90'}`}>
                  خطوات معمارية من الصفر للإنتاج
                </p>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' })
                }
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_35px_rgba(251,191,36,0.4)]'
                }`}
              >
                <span>استكشف المختبرات ({courses.length})</span>
                <ChevronDown size={17} />
              </button>
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): طرفية معاينة مخططات الإنتاج التفاعلية */}
          <div className="lg:col-span-6">
            <div
              className={`backdrop-blur-2xl border rounded-3xl p-6 space-y-5 relative overflow-hidden transition-all ${
                isLight
                  ? 'bg-white/88 border-slate-200/90 shadow-[0_20px_55px_rgba(15,23,42,0.1)]'
                  : 'bg-[#050A15]/68 border-amber-400/35 shadow-[0_25px_75px_rgba(0,0,0,0.75)]'
              }`}
            >
              <div
                className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                  isLight ? 'via-amber-500' : 'via-amber-400'
                } to-transparent`}
              />

              {/* شريط نافذة الطرفية */}
              <div
                className={`flex items-center justify-between border-b pb-3.5 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
                dir="ltr"
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span
                    className={`text-xs font-mono ml-2 ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {currentBlueprint.file}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                    isLight
                      ? 'text-amber-800 bg-amber-50 border-amber-200'
                      : 'text-amber-300 bg-amber-500/15 border-amber-400/35'
                  }`}
                >
                  {currentBlueprint.badge}
                </span>
              </div>

              {/* أزرار التبديل بين المخططات */}
              <div
                className={`grid grid-cols-3 gap-2 p-1.5 rounded-2xl border ${
                  isLight
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-[#030712]/70 border-white/10'
                }`}
                dir="ltr"
              >
                {BLUEPRINT_SIMULATOR_MODES.map((mode, idx) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveBlueprintIdx(idx)}
                    className={`py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      activeBlueprintIdx === idx
                        ? isLight
                          ? 'bg-slate-950 text-white shadow-sm'
                          : 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-950'
                          : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode.tab}
                  </button>
                ))}
              </div>

              {/* المكدس التقني */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-bold flex items-center gap-1.5 ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    <Code2 size={14} className={isLight ? 'text-amber-600' : 'text-amber-400'} />{' '}
                    المكدس الهندسي المعتمد:
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      isLight ? 'text-emerald-700' : 'text-emerald-300'
                    }`}
                    dir="ltr"
                  >
                    {currentBlueprint.timeToShip}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2" dir="ltr">
                  {currentBlueprint.stack.map((tech) => (
                    <span
                      key={tech}
                      className={`text-xs font-mono px-3 py-1 rounded-lg border ${
                        isLight
                          ? 'text-amber-900 bg-amber-50 border-amber-200'
                          : 'text-amber-200 bg-amber-950/50 border-amber-400/30'
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* مخرجات الكورس */}
              <div
                className={`border rounded-2xl p-4 space-y-2.5 ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-[#030712]/65 border-white/10'
                }`}
              >
                <span
                  className={`text-[11px] font-mono block ${
                    isLight ? 'text-slate-600 font-semibold' : 'text-slate-300'
                  }`}
                >
                  مخرجات التنفيذ داخل المختبر:
                </span>
                <ul className="space-y-2">
                  {currentBlueprint.deliverables.map((item, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-2 text-xs ${
                        isLight ? 'text-slate-800' : 'text-slate-100'
                      }`}
                    >
                      <CheckCircle2
                        size={14}
                        className={`shrink-0 mt-0.5 ${
                          isLight ? 'text-emerald-600' : 'text-emerald-400'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* نموذج العائد */}
              <div
                className={`pt-2 border-t flex items-center justify-between text-xs ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                <span
                  className={`flex items-center gap-1.5 ${
                    isLight ? 'text-slate-600 font-medium' : 'text-slate-300'
                  }`}
                >
                  <Rocket size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} /> نموذج الإيرادات:
                </span>
                <span
                  className={`font-mono font-bold ${
                    isLight ? 'text-cyan-800' : 'text-cyan-300'
                  }`}
                  dir="ltr"
                >
                  {currentBlueprint.monetization}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. مساحة الكراش كورسات والفلاتر                                       */}
      {/* ===================================================================== */}
      <div
        id="forge-labs"
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-12 relative z-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className={`flex flex-wrap gap-2 border p-2 rounded-2xl w-fit ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTrack === 'all'
                  ? isLight
                    ? 'bg-slate-950 text-white'
                    : 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas'
                  ? isLight
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} />
              <span>هندسة الأرباح والـ SaaS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps'
                  ? isLight
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={14} />
              <span>خرائط التنفيذ التقنية</span>
            </button>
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
              placeholder="ابحث عن كورس أو تقنية..."
              className={`w-full border rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm outline-none transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 focus:border-amber-600 text-slate-950 placeholder:text-slate-400 shadow-sm'
                  : 'bg-[#080E1C] border-slate-800 focus:border-amber-400/60 text-white placeholder:text-slate-500'
              }`}
            />
          </div>
        </div>

        {loading ? (
          <div
            className={`flex flex-col justify-center items-center py-24 gap-3 ${
              isLight ? 'text-amber-700' : 'text-amber-400'
            }`}
          >
            <Loader2 size={44} className="animate-spin" />
            <span className="text-xs font-mono text-slate-500">LOADING_FORGE_LABS...</span>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div
            className={`border rounded-3xl p-16 text-center space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <GraduationCap
              size={48}
              className={`mx-auto ${isLight ? 'text-amber-600/70' : 'text-amber-400/60'}`}
            />
            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
              لا توجد كراش كورسات مطابقة حالياً
            </h3>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course) => {
              const bp = course.courseBlueprint || {};
              const isSaas = course.studioType === 'business_saas';
              const modulesCount =
                bp.modules?.length || Math.max(1, (course.sections?.length || 2) - 2);

              return (
                <Link
                  key={course._id}
                  to={`/forge/${course._id}`}
                  className={`group border rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 relative overflow-hidden ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-amber-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_45px_rgba(217,119,6,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-amber-400/50 hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]'
                  }`}
                >
                  <div
                    className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                      isLight ? 'via-amber-500/60' : 'via-amber-400/40'
                    } to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="space-y-5 relative z-10">
                    <CourseCardVisual
                      course={course}
                      bp={bp}
                      isSaas={isSaas}
                      modulesCount={modulesCount}
                      isLight={isLight}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <h2
                        className={`heading-xeriv text-lg font-bold leading-snug transition-colors line-clamp-2 ${
                          isLight
                            ? 'text-slate-950 group-hover:text-amber-700'
                            : 'text-white group-hover:text-amber-200'
                        }`}
                      >
                        {bp.courseTitle || course.articleTitle}
                      </h2>

                      <div
                        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600'
                            : 'bg-slate-950 border-slate-800 text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300'
                        }`}
                      >
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <p
                      className={`text-sm leading-relaxed line-clamp-3 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {bp.courseSubtitle || course.articleExcerpt}
                    </p>
                  </div>

                  <div
                    className={`pt-5 mt-6 border-t space-y-3.5 relative z-10 ${
                      isLight ? 'border-slate-100' : 'border-slate-800/80'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between text-xs font-bold ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      <span
                        className={`flex items-center gap-1.5 ${
                          isLight ? 'text-amber-700' : 'text-amber-300'
                        }`}
                      >
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />{' '}
                        {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span
                        className={`flex items-center gap-1 font-bold ${
                          isLight ? 'text-slate-800' : 'text-slate-300'
                        }`}
                      >
                        <Award size={13} className={isLight ? 'text-amber-600' : 'text-amber-400'} />{' '}
                        {bp.difficulty || 'مستوى تطبيقي متقدم'}
                      </span>
                      <span>بواسطة {course.authorName || 'XERIV Forge'}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Forge;