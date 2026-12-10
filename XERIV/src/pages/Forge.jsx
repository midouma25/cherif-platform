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
    monetization: 'B2B Recurring Subscriptions ($49–$299/mo)',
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
    monetization: 'Enterprise Automation Retainers ($1,500+)',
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

const CourseCardVisual = ({ course, bp, isSaas, modulesCount }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = resolveCourseCover(bp.coverImage || course.coverImage || course.heroImage);

  if (coverUrl && !imgFailed) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.08] bg-[#04070F]">
        <img
          src={coverUrl}
          alt={bp.courseTitle || course.articleTitle}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080E1C] via-transparent to-transparent opacity-80" />
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full backdrop-blur-md border ${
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
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.07] bg-gradient-to-br from-[#0B1222] via-[#060B16] to-[#03060D] p-4 flex flex-col justify-between select-none">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: isSaas
            ? 'linear-gradient(to right, rgba(245,158,11,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.16) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full border ${
            isSaas
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>

        <span
          dir="ltr"
          className="text-[10px] font-mono text-slate-400 bg-slate-950/80 border border-white/10 px-2 py-0.5 rounded-md"
        >
          {modulesCount} MODULES
        </span>
      </div>

      <div
        className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-white/[0.06]"
        dir="ltr"
      >
        <span>XERIV // BLUEPRINT_LAB</span>
        <span className={isSaas ? 'text-amber-400' : 'text-emerald-400'}>● PRODUCTION READY</span>
      </div>
    </div>
  );
};

const Forge = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBlueprintIdx, setActiveBlueprintIdx] = useState(0);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest?contentType=crash_course`);
        if (res.data?.success) {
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
        setLoading(false);
      }
    };
    fetchCourses();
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
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ===================================================================== */}
      {/* 1. الواجهة الهندسية المنقسمة + طرفية المخططات (Builder Terminal Hero) */}
      {/* ===================================================================== */}
      <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden pt-28 pb-16 border-b border-white/[0.07]">
        {/* الفيديو الخلفي الحي لأكاديمية Forge */}
        <XerivDynamicSlot
          slotId="forge_hero"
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

        {/* شبكة كهرمانية دقيقة وأقنعة قراءة */}
        <div
          className="absolute inset-0 opacity-[0.13] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.18) 1px, transparent 1px)',
            backgroundSize: '42px 42px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/95 via-[#030712]/78 to-[#030712]/88 pointer-events-none" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* العمود الأيمن (6 أعمدة): خطاب الأكاديمية وأزرار المسارات */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-mono font-black tracking-wider uppercase backdrop-blur-xl">
              <GraduationCap size={15} className="text-amber-400" />
              <span>XERIV FORGE // ENGINEERING CRASH COURSES</span>
            </div>

            <h1 className="heading-xeriv text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.14] tracking-tight">
              أكاديمية البناء المعماري، <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-300 to-emerald-400">
                ومختبر إطلاق المنتجات.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed font-medium">
              لا نبيع دروساً نظرية مملة. كل كراش كورس في <strong className="text-white">Forge</strong> هو مخطط هندسي وتجاري متكامل بالأكواد الجاهزة، نماذج التسعير، وخطوات النشر الفعلي.
            </p>

            {/* بطاقتا المسارين الرئيسيين */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('business_saas')}
                className="text-right p-4 rounded-2xl bg-[#080E1C]/90 hover:bg-[#0D1528] border border-amber-500/30 hover:border-amber-400 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Briefcase size={18} className="text-amber-400" />
                  <ArrowUpLeft
                    size={15}
                    className="text-slate-500 group-hover:text-amber-300 transition-colors"
                  />
                </div>
                <p className="text-sm font-black text-white">هندسة الأرباح والـ SaaS</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  بناء منتجات برمجية قابلة للتسويق والاشتراك
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('roadmap_steps')}
                className="text-right p-4 rounded-2xl bg-[#080E1C]/90 hover:bg-[#0D1528] border border-emerald-500/30 hover:border-emerald-400 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Terminal size={18} className="text-emerald-400" />
                  <ArrowUpLeft
                    size={15}
                    className="text-slate-500 group-hover:text-emerald-300 transition-colors"
                  />
                </div>
                <p className="text-sm font-black text-white">خرائط التنفيذ التقنية</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  خطوات معمارية مركّزة من الصفر للإنتاج
                </p>
              </button>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-8 py-4 rounded-2xl font-black text-sm inline-flex items-center gap-2 transition-all shadow-[0_0_35px_rgba(251,191,36,0.35)] hover:scale-[1.02] cursor-pointer"
              >
                <span>استكشف جميع المختبرات ({courses.length})</span>
                <ChevronDown size={18} />
              </button>
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): طرفية معاينة مخططات الإنتاج التفاعلية */}
          <div className="lg:col-span-6">
            <div className="bg-[#070B16]/95 backdrop-blur-2xl border border-amber-500/25 rounded-3xl p-6 shadow-[0_25px_75px_rgba(0,0,0,0.85)] space-y-5 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              {/* شريط نافذة الطرفية */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5" dir="ltr">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs font-mono text-slate-400 ml-2">
                    {currentBlueprint.file}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-black text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded-md">
                  {currentBlueprint.badge}
                </span>
              </div>

              {/* أزرار التبديل بين المخططات */}
              <div className="grid grid-cols-3 gap-2 bg-[#030712] p-1.5 rounded-2xl border border-slate-800" dir="ltr">
                {BLUEPRINT_SIMULATOR_MODES.map((mode, idx) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveBlueprintIdx(idx)}
                    className={`py-2 px-2 rounded-xl text-xs font-mono font-black transition-all cursor-pointer ${
                      activeBlueprintIdx === idx
                        ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode.tab}
                  </button>
                ))}
              </div>

              {/* المكدس التقني */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold flex items-center gap-1.5">
                    <Code2 size={14} className="text-amber-400" /> المكدس الهندسي المعتمد:
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400" dir="ltr">
                    {currentBlueprint.timeToShip}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2" dir="ltr">
                  {currentBlueprint.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-amber-200 bg-amber-950/35 border border-amber-500/25 px-3 py-1 rounded-lg"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* مخرجات الكورس */}
              <div className="bg-[#040812] border border-slate-800/90 rounded-2xl p-4 space-y-2.5">
                <span className="text-[11px] font-mono text-slate-400 block">
                  مخرجات التنفيذ داخل المختبر:
                </span>
                <ul className="space-y-2">
                  {currentBlueprint.deliverables.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* نموذج العائد */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Rocket size={14} className="text-cyan-400" /> نموذج الإيرادات:
                </span>
                <span className="font-mono font-bold text-cyan-300" dir="ltr">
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
          <div className="flex flex-wrap gap-2 bg-[#080E1C] border border-white/[0.08] p-2 rounded-2xl w-fit">
            <button
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeTrack === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} />
              <span>هندسة الأرباح والـ SaaS</span>
            </button>
            <button
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps'
                  ? 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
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
              className="w-full bg-[#080E1C] border border-slate-800 focus:border-amber-400/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-24 text-amber-400 gap-3">
            <Loader2 size={44} className="animate-spin" />
            <span className="text-xs font-mono text-slate-400">LOADING_FORGE_LABS...</span>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-[#080E1C] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <GraduationCap size={48} className="mx-auto text-amber-400/60" />
            <h3 className="text-xl font-black text-white">لا توجد كراش كورسات مطابقة حالياً</h3>
            <p className="text-sm text-slate-400">
              استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي!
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
                  className="group bg-[#080E1C] border border-white/[0.08] hover:border-amber-400/50 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)] hover:-translate-y-1 relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="space-y-5 relative z-10">
                    <CourseCardVisual
                      course={course}
                      bp={bp}
                      isSaas={isSaas}
                      modulesCount={modulesCount}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <h2 className="heading-xeriv text-xl font-black text-white leading-snug group-hover:text-amber-200 transition-colors line-clamp-2">
                        {bp.courseTitle || course.articleTitle}
                      </h2>

                      <div className="w-9 h-9 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300 transition-all shrink-0">
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                      {bp.courseSubtitle || course.articleExcerpt}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-slate-800/80 space-y-3.5 relative z-10">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-cyan-400" />{' '}
                        {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 text-slate-300 font-bold">
                        <Award size={13} className="text-amber-400" />{' '}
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