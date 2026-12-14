import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Server,
  MonitorSmartphone,
  CheckCircle,
  Hexagon,
  Loader2,
  X,
  Send,
  CheckCircle2,
  Cpu,
  Shield,
  Gauge,
  ChevronDown,
  Zap,
  Lock,
  Wrench,
  Sparkles,
  Clock
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const SLOT_BY_PRODUCT_ID = {
  'default-1': 'systems_enterprise',
  'default-2': 'systems_fintech',
  'default-3': 'systems_vision'
};

const HERO_INSPECTOR_NODES = [
  {
    id: 'erp',
    code: 'NODE-01 // ERP & POS',
    name: 'XERIV Enterprise Kernel',
    stage: 'قيد التطوير والاختبار (75%)',
    progress: 75,
    latency: '< 0.1s Target',
    throughput: '12,400 tx/sec',
    metrics: [
      { label: 'قيود محاسبية ومخزنية', value: 'دقة عشرية صارمة' },
      { label: 'العمل بدون إنترنت', value: 'Offline-First' }
    ]
  },
  {
    id: 'algo',
    code: 'NODE-02 // QUANT FINTECH',
    name: 'Phoenix Algorithmic Engine',
    stage: 'قيد البناء الخوارزمي (55%)',
    progress: 55,
    latency: '0.02s Target',
    throughput: '50,000 ticks/sec',
    metrics: [
      { label: 'حماية رأس المال', value: 'Dynamic Risk Guard' },
      { label: 'بيئة الاختبار', value: 'Backtesting Lab' }
    ]
  },
  {
    id: 'vision',
    code: 'NODE-03 // NEURAL VISION',
    name: 'Vision & DSP Core',
    stage: 'مرحلة النمذجة الأولية (40%)',
    progress: 40,
    latency: '8ms Target',
    throughput: '120 FPS Stream',
    metrics: [
      { label: 'معالجة محلية على العتاد', value: 'Zero Cloud Leak' },
      { label: 'الحالة الحالية', value: 'R&D Prototype' }
    ]
  }
];

const BENCHMARK_ROWS = [
  {
    metric: 'زمن الاستجابة وتنفيذ المعاملات',
    xeriv: '< 0.1 ثانية (معمارية محلية فائقة السرعة)',
    legacy: '2.5 إلى 6 ثوانٍ (تأخير الخوادم السحابية)'
  },
  {
    metric: 'العمل عند انقطاع الإنترنت',
    xeriv: 'استمرارية 100% مع مزامنة تلقائية مشفرة',
    legacy: 'توقف كامل للعمليات ونقاط البيع'
  },
  {
    metric: 'سيادة البيانات والخصوصية',
    xeriv: 'ملكية كاملة للبيانات + تشفير RBAC صارم',
    legacy: 'بياناتك رهينة اشتراكات ومنصات خارجية'
  },
  {
    metric: 'التخصيص والأتمتة بالذكاء الاصطناعي',
    xeriv: 'نواة معيارية قابلة للتوسع والربط البرمجي',
    legacy: 'قوالب جامدة وتكاليف تعديل باهظة'
  }
];

const defaultProducts = [
  {
    _id: 'default-1',
    title: 'XERIV ERP & POS System',
    category: 'Desktop / Enterprise',
    tech: ['TypeScript', 'Node.js', 'React', 'SQLite / Prisma'],
    results: 'الهدف الهندسي: استجابة 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).',
    desc: 'نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات بمحرك قيود مالية ومخزنية دقيق وقاعدة بيانات محلية فائقة السرعة.',
    iconType: 'erp',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 75,
    statusLabel: 'قيد التطوير والاختبار',
    telemetryLabel: 'BUILD IN PROGRESS // 75%'
  },
  {
    _id: 'default-2',
    title: 'Phoenix Algorithmic Bot',
    category: 'FinTech / Quantitative AI',
    tech: ['Python', 'XGBoost', 'Binance API', 'MQL5'],
    results: 'الهدف الهندسي: أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.',
    desc: 'محرك تداول خوارزمي لتحليل البيانات الزمنية وتنفيذ الأوامر آلياً بناءً على مؤشرات السيولة وإدارة المخاطر.',
    iconType: 'bot',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 55,
    statusLabel: 'قيد البناء الخوارزمي',
    telemetryLabel: 'ALGO LAB // 55%'
  },
  {
    _id: 'default-3',
    title: 'Vision & DSP Engines',
    category: 'AI Integration / Vision',
    tech: ['OpenCV', 'MediaPipe', 'Node.js', 'Python'],
    results: 'الهدف الهندسي: دقة تتجاوز 99% في التعرف على الإيماءات وتحليل الإشارات.',
    desc: 'محركات رؤية حاسوبية ومعالجة إشارات رقمية في الوقت الفعلي للأنظمة الصناعية والأمنية والطبية.',
    iconType: 'ai',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 40,
    statusLabel: 'مرحلة البحث والتطوير',
    telemetryLabel: 'R&D PIPELINE // 40%'
  }
];

const SystemViewportFallback = ({ product, isLight }) => (
  <div
    className={`relative w-full aspect-video rounded-2xl overflow-hidden border p-4 flex flex-col justify-between select-none ${
      isLight
        ? 'border-slate-200 bg-gradient-to-br from-slate-100 via-white to-cyan-50/60'
        : 'border-white/[0.08] bg-gradient-to-br from-[#060C1A] via-[#040812] to-[#02050B]'
    }`}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(8,145,178,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.16) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
        backgroundSize: '22px 22px'
      }}
    />
    <div
      className={`relative z-10 flex items-center justify-between text-[10px] font-mono ${
        isLight ? 'text-cyan-800' : 'text-cyan-400'
      }`}
      dir="ltr"
    >
      <span
        className={`px-2 py-0.5 rounded border font-bold ${
          isLight
            ? 'bg-cyan-50 border-cyan-200'
            : 'bg-cyan-500/10 border-cyan-500/25'
        }`}
      >
        {product.telemetryLabel || 'XERIV // IN_ENGINEERING'}
      </span>
      <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
        ● IN DEVELOPMENT
      </span>
    </div>

    <div className="relative z-10 my-auto flex items-center justify-center">
      <div
        className={`px-4 py-2 rounded-xl border text-center ${
          isLight
            ? 'bg-white/95 border-amber-300 shadow-sm'
            : 'bg-slate-950/85 border-amber-500/25'
        }`}
      >
        <p className={`text-[11px] font-mono font-bold ${isLight ? 'text-slate-900' : 'text-slate-200'}`} dir="ltr">
          {product.title}
        </p>
        <p className={`text-[10px] mt-0.5 font-semibold ${isLight ? 'text-amber-700' : 'text-amber-300/90'}`}>
          {product.statusLabel || 'قيد التطوير الهندسي'}
        </p>
      </div>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500"
      dir="ltr"
    >
      <span>ARCH: SOVEREIGN_B2B</span>
      <span>PRE-RELEASE</span>
    </div>
  </div>
);

const Systems = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(true);
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultForm, setConsultForm] = useState({
    name: '',
    contact: '',
    requestType: 'early_access',
    system: 'XERIV ERP & POS System',
    notes: ''
  });
  const [consultSubmitted, setConsultSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/systems`)
      .then((res) => {
        if (isMounted && res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setProducts([...res.data.data, ...defaultProducts]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedNode = HERO_INSPECTOR_NODES[activeNodeIdx];

  const openEarlyAccessModal = (systemTitle = 'XERIV ERP & POS System', type = 'early_access') => {
    setConsultSubmitted(false);
    setConsultForm((prev) => ({
      ...prev,
      requestType: type,
      system: systemTitle
    }));
    setConsultOpen(true);
  };

  const renderIcon = (type) => {
    if (type === 'bot')
      return <BarChart className={isLight ? 'text-blue-700' : 'text-blue-400'} size={23} strokeWidth={1.6} />;
    if (type === 'ai')
      return <Server className={isLight ? 'text-indigo-700' : 'text-indigo-400'} size={23} strokeWidth={1.6} />;
    return <MonitorSmartphone className={isLight ? 'text-cyan-700' : 'text-cyan-400'} size={23} strokeWidth={1.6} />;
  };

  const normalizeTech = (tech) => {
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') {
      return tech
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  };

  const handleConsultSubmit = (e) => {
    e.preventDefault();
    if (!consultForm.name.trim() || !consultForm.contact.trim()) return;
    setConsultSubmitted(true);
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. غرفة العمليات وخارطة التطوير (Sora-Grade Asymmetric Hero)          */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 ${
          isLight ? 'border-b border-slate-200/80' : ''
        }`}
      >
        <XerivDynamicSlot
          slotId="systems_hero"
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
            <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/88 via-[#030712]/42 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* الجانب الأيمن (7 أعمدة): رسالة تجارية مختصرة */}
          <div
            className={`lg:col-span-7 space-y-6 text-right transition-all ${
              isLight
                ? 'bg-white/82 backdrop-blur-2xl border border-white/95 ring-1 ring-inset ring-white rounded-[2rem] p-6 sm:p-8 shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                : ''
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase backdrop-blur-xl ${
                  isLight
                    ? 'bg-cyan-50/90 border-cyan-200 text-cyan-800 shadow-sm'
                    : 'bg-[#030712]/65 border-cyan-400/40 text-cyan-300'
                }`}
              >
                <Cpu size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                <span>XERIV SYSTEMS // B2B INFRASTRUCTURE</span>
              </div>

              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold backdrop-blur-xl ${
                  isLight
                    ? 'bg-amber-50/95 border-amber-300 text-amber-900 shadow-sm'
                    : 'bg-[#030712]/65 border-amber-400/45 text-amber-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full animate-ping ${isLight ? 'bg-amber-600' : 'bg-amber-400'}`} />
                <span>Pre-Release</span>
              </div>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
            >
              أنظمة تشغيل مؤسسية
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-cyan-800 to-sky-700'
                    : 'from-white via-cyan-200 to-sky-400'
                }`}
              >
                تُدار بالذكاء وتعمل بلا توقف
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg max-w-xl leading-[1.8] ${
                isLight
                  ? 'text-slate-700 font-medium'
                  : 'text-slate-200/95 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
            >
              نبني محركات ERP ونقاط بيع ومنصات تداول خوارزمية عالية الاعتمادية — مصممة لرفع كفاءة الشركات وحماية سيادة بياناتها بالكامل
            </p>

            {/* مؤشرات المعايير الهندسية */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-white/95 border-slate-200 text-slate-800 shadow-sm'
                    : 'bg-[#030712]/65 border-white/15 text-slate-100'
                }`}
              >
                <Zap size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                استجابة &lt; 0.1s
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-white/95 border-slate-200 text-slate-800 shadow-sm'
                    : 'bg-[#030712]/65 border-white/15 text-slate-100'
                }`}
              >
                <Shield size={14} className={isLight ? 'text-emerald-700' : 'text-emerald-400'} />
                معمارية Offline-First
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-amber-50/95 border-amber-300 text-amber-900 shadow-sm'
                    : 'bg-[#030712]/65 border-amber-400/35 text-amber-200'
                }`}
              >
                <Wrench size={14} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
                سيادة كاملة للبيانات
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('systems-arsenal')?.scrollIntoView({ behavior: 'smooth' })
                }
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.4)]'
                }`}
              >
                <span>استكشف الأنظمة ({products.length})</span>
                <ChevronDown size={17} />
              </button>

              <button
                type="button"
                onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all backdrop-blur-xl cursor-pointer ${
                  isLight
                    ? 'bg-white/95 hover:bg-white text-slate-900 border border-amber-400 hover:border-amber-500 shadow-sm'
                    : 'bg-[#030712]/70 hover:bg-[#070D19]/90 text-white border border-amber-400/50 hover:border-amber-300'
                }`}
              >
                <Sparkles size={16} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                <span>احجز الوصول المبكر</span>
              </button>
            </div>
          </div>

          {/* الجانب الأيسر (5 أعمدة): محاكي متابعة تقدم البناء الهندسي */}
          <div className="lg:col-span-5">
            <div
              className={`backdrop-blur-2xl border rounded-3xl p-6 space-y-5 relative overflow-hidden transition-all ${
                isLight
                  ? 'bg-white/88 border-white/95 ring-1 ring-inset ring-white shadow-[0_24px_65px_rgba(15,23,42,0.14)]'
                  : 'bg-[#050A15]/68 border-cyan-400/30 shadow-[0_25px_70px_rgba(0,0,0,0.75)]'
              }`}
            >
              <div
                className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                  isLight ? 'via-cyan-600' : 'via-amber-400'
                } to-transparent`}
              />

              <div
                className={`flex items-center justify-between border-b pb-3.5 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Gauge size={16} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      isLight ? 'text-slate-950' : 'text-white'
                    }`}
                    dir="ltr"
                  >
                    BUILD MONITOR
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'text-amber-800 bg-amber-50 border-amber-200'
                      : 'text-amber-300 bg-amber-500/15 border-amber-400/35'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isLight ? 'bg-amber-600' : 'bg-amber-400'}`} />
                  IN_DEVELOPMENT
                </span>
              </div>

              {/* أزرار التبديل بين الأنظمة */}
              <div
                className={`grid grid-cols-3 gap-2 p-1.5 rounded-2xl border ${
                  isLight
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-[#030712]/70 border-white/10'
                }`}
              >
                {HERO_INSPECTOR_NODES.map((node, idx) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeIdx(idx)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      activeNodeIdx === idx
                        ? isLight
                          ? 'bg-slate-950 text-white shadow-sm'
                          : 'bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-950'
                          : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {node.id.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* بيانات النظام المختار */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p
                      className={`text-[10px] font-mono font-bold ${
                        isLight ? 'text-cyan-700' : 'text-cyan-300'
                      }`}
                      dir="ltr"
                    >
                      {selectedNode.code}
                    </p>
                    <h3
                      className={`text-lg font-bold mt-0.5 ${
                        isLight ? 'text-slate-950' : 'text-white'
                      }`}
                      dir="ltr"
                    >
                      {selectedNode.name}
                    </h3>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                      isLight
                        ? 'text-amber-800 bg-amber-50 border-amber-200'
                        : 'text-amber-300 bg-amber-950/60 border-amber-400/35'
                    }`}
                  >
                    {selectedNode.progress}% مكتمل
                  </span>
                </div>

                {/* شريط تقدم البناء */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`flex items-center gap-1 ${
                        isLight ? 'text-slate-700 font-medium' : 'text-slate-200'
                      }`}
                    >
                      <Clock size={12} className={isLight ? 'text-amber-600' : 'text-amber-400'} />{' '}
                      {selectedNode.stage}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        isLight ? 'text-amber-700' : 'text-amber-300'
                      }`}
                    >
                      {selectedNode.progress}%
                    </span>
                  </div>
                  <div
                    className={`w-full h-2 rounded-full overflow-hidden border ${
                      isLight
                        ? 'bg-slate-100 border-slate-200'
                        : 'bg-[#030712]/80 border-white/10'
                    }`}
                  >
                    <div
                      className={`h-full bg-gradient-to-l rounded-full transition-all duration-500 ${
                        isLight ? 'from-amber-500 to-cyan-600' : 'from-amber-400 to-cyan-400'
                      }`}
                      style={{ width: `${selectedNode.progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3" dir="ltr">
                  <div
                    className={`border rounded-2xl p-3.5 ${
                      isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-[#030712]/65 border-white/10'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-500 block">TARGET LATENCY</span>
                    <span
                      className={`text-base font-bold font-mono mt-0.5 block ${
                        isLight ? 'text-cyan-700' : 'text-cyan-300'
                      }`}
                    >
                      {selectedNode.latency}
                    </span>
                  </div>
                  <div
                    className={`border rounded-2xl p-3.5 ${
                      isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-[#030712]/65 border-white/10'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-500 block">THROUGHPUT</span>
                    <span
                      className={`text-sm font-bold font-mono mt-1 block ${
                        isLight ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {selectedNode.throughput}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {selectedNode.metrics.map((m, i) => (
                    <div
                      key={i}
                      className={`border rounded-xl p-3 text-right ${
                        isLight
                          ? 'bg-cyan-50/70 border-cyan-200'
                          : 'bg-cyan-950/35 border-cyan-400/25'
                      }`}
                    >
                      <span className={`text-[10px] block ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                        {m.label}
                      </span>
                      <span
                        className={`text-xs font-bold mt-0.5 block ${
                          isLight ? 'text-cyan-800' : 'text-cyan-300'
                        }`}
                      >
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. ترسانة الأنظمة والبرمجيات قيد التطوير                              */}
      {/* ===================================================================== */}
      <div
        id="systems-arsenal"
        className={`w-full max-w-7xl mx-auto px-6 py-20 space-y-20 relative z-10 ${
          isLight ? '' : 'border-t border-white/[0.06]'
        }`}
      >
        <div className="space-y-8">
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
              isLight ? 'border-slate-200' : 'border-white/[0.08]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Hexagon className={isLight ? 'text-cyan-700' : 'text-cyan-400'} size={23} />
              <div>
                <h2
                  className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  خارطة الأنظمة والبرمجيات
                </h2>
                <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  جميع الأنظمة أدناه تخضع حالياً للتطوير والاختبار المعماري قبل الإطلاق التجاري.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-xs font-bold border px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 ${
                  isLight
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                }`}
              >
                <Wrench size={13} />
                <span>قيد التطوير حالياً</span>
              </span>
              {loading && (
                <Loader2 size={20} className={`animate-spin ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {products.map((product) => {
              const slotId = product.slotId || SLOT_BY_PRODUCT_ID[product._id];
              const isInDev = product.inDevelopment !== false;
              const progress = typeof product.progress === 'number' ? product.progress : 60;

              return (
                <div
                  key={product._id}
                  className={`border rounded-3xl p-6 sm:p-7 transition-all duration-300 group flex flex-col h-full relative overflow-hidden ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-cyan-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_45px_rgba(8,145,178,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-cyan-500/50 hover:shadow-[0_20px_50px_rgba(6,182,212,0.12)]'
                  }`}
                >
                  <div
                    className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                      isLight ? 'via-cyan-600/60' : 'via-amber-400/50'
                    } to-transparent opacity-60 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="flex justify-between items-center gap-2 mb-5 relative z-10">
                    <div
                      className={`border p-3 rounded-2xl ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      {renderIcon(product.iconType)}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`text-[10px] font-mono font-bold tracking-wider uppercase px-3 py-1 rounded-full border ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                            : 'text-cyan-300 bg-cyan-950/40 border-cyan-500/25'
                        }`}
                      >
                        {product.category}
                      </span>
                      {isInDev && (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold border px-2.5 py-0.5 rounded-full ${
                            isLight
                              ? 'text-amber-800 bg-amber-50 border-amber-200'
                              : 'text-amber-300 bg-amber-500/15 border-amber-500/35'
                          }`}
                        >
                          <Lock size={10} />
                          <span>قيد التطوير ({progress}%)</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-5 relative z-10">
                    {slotId ? (
                      <XerivDynamicSlot
                        slotId={slotId}
                        variant="card"
                        className="w-full aspect-video"
                        fallback={<SystemViewportFallback product={product} isLight={isLight} />}
                      />
                    ) : (
                      <SystemViewportFallback product={product} isLight={isLight} />
                    )}
                  </div>

                  <div className="space-y-2 mb-6 flex-grow relative z-10">
                    <h3
                      className={`heading-xeriv text-lg sm:text-xl font-bold transition-colors ${
                        isLight
                          ? 'text-slate-950 group-hover:text-cyan-700'
                          : 'text-white group-hover:text-cyan-200'
                      }`}
                    >
                      {product.title}
                    </h3>
                    {product.authorName && (
                      <p
                        className={`text-[11px] font-mono ${
                          isLight ? 'text-cyan-700 font-semibold' : 'text-cyan-400/80'
                        }`}
                      >
                        فريق الهندسة: {product.authorName}
                      </p>
                    )}
                    <p
                      className={`text-sm leading-[1.75] pt-1 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {product.desc}
                    </p>
                  </div>

                  <div className="space-y-4 mt-auto relative z-10">
                    {isInDev && (
                      <div
                        className={`border rounded-2xl p-3.5 space-y-2 ${
                          isLight
                            ? 'bg-amber-50/60 border-amber-200'
                            : 'bg-[#040812] border-amber-500/20'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span
                            className={`font-bold flex items-center gap-1.5 ${
                              isLight ? 'text-amber-800' : 'text-amber-300'
                            }`}
                          >
                            <Wrench size={12} />
                            <span>{product.statusLabel || 'قيد التطوير والاختبار'}</span>
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              isLight ? 'text-amber-800' : 'text-amber-300'
                            }`}
                          >
                            {progress}%
                          </span>
                        </div>
                        <div
                          className={`w-full h-1.5 rounded-full overflow-hidden ${
                            isLight ? 'bg-amber-200/60' : 'bg-slate-900'
                          }`}
                        >
                          <div
                            className={`h-full bg-gradient-to-l rounded-full ${
                              isLight ? 'from-amber-500 to-cyan-600' : 'from-amber-400 to-cyan-400'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div
                      className={`border rounded-2xl p-3.5 flex items-start gap-3 ${
                        isLight
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-[#040812] border-emerald-500/20'
                      }`}
                    >
                      <CheckCircle
                        className={`mt-0.5 shrink-0 ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                        size={16}
                      />
                      <span
                        className={`text-xs font-bold leading-relaxed ${
                          isLight ? 'text-slate-800' : 'text-slate-200'
                        }`}
                      >
                        {product.results}
                      </span>
                    </div>

                    <div
                      className={`flex flex-wrap gap-1.5 pt-2 border-t ${
                        isLight ? 'border-slate-100' : 'border-slate-800/70'
                      }`}
                    >
                      {normalizeTech(product.tech).map((t, index) => (
                        <span
                          key={index}
                          className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${
                            isLight
                              ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                              : 'text-cyan-200/80 bg-cyan-950/35 border-cyan-900/50'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => openEarlyAccessModal(product.title, 'early_access')}
                      className={`w-full py-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                        isLight
                          ? 'bg-slate-950 hover:bg-cyan-700 text-white border-slate-950 hover:border-cyan-700'
                          : 'bg-slate-950 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border-cyan-500/30 hover:border-cyan-400'
                      }`}
                    >
                      سجّل اهتمامك للوصول المبكر ←
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. جدول المقارنة المعمارية (Benchmark Matrix)                       */}
        {/* =================================================================== */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span
              className={`text-xs font-mono font-bold uppercase tracking-widest ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              ARCHITECTURAL BENCHMARK
            </span>
            <h2
              className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              مقارنة الأداء والمعمارية
            </h2>
          </div>

          <div
            className={`overflow-x-auto rounded-3xl border ${
              isLight
                ? 'border-slate-200 bg-white shadow-sm'
                : 'border-white/[0.08] bg-[#080E1C]'
            }`}
          >
            <table className="w-full text-right border-collapse">
              <thead>
                <tr
                  className={`border-b text-xs font-bold ${
                    isLight
                      ? 'border-slate-200 bg-slate-50'
                      : 'border-slate-800 bg-[#050A14]'
                  }`}
                >
                  <th className={`p-5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    المعيار الهندسي
                  </th>
                  <th className={`p-5 ${isLight ? 'text-cyan-800' : 'text-cyan-300'}`}>
                    منظومة XERIV
                  </th>
                  <th className="p-5 text-slate-500">الأنظمة التقليدية</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-xs sm:text-sm ${
                  isLight ? 'divide-slate-200/80' : 'divide-slate-800/70'
                }`}
              >
                {BENCHMARK_ROWS.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      isLight ? 'hover:bg-slate-50/80' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className={`p-5 font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                      {row.metric}
                    </td>
                    <td
                      className={`p-5 font-bold ${
                        isLight ? 'text-emerald-700' : 'text-emerald-300'
                      }`}
                    >
                      {row.xeriv}
                    </td>
                    <td className="p-5 text-slate-500">{row.legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* =================================================================== */}
        {/* 4. دعوة قائمة الوصول المبكر والتطوير المخصص                       */}
        {/* =================================================================== */}
        <div
          className={`border rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-white via-amber-50/60 to-cyan-50/60 border-amber-200 shadow-[0_20px_55px_rgba(15,23,42,0.08)]'
              : 'bg-gradient-to-br from-[#080E1C] via-[#0B172A] to-[#071122] border-amber-500/30 shadow-[0_25px_70px_rgba(0,0,0,0.65)]'
          }`}
        >
          <div
            className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
              isLight ? 'via-amber-500' : 'via-amber-400'
            } to-transparent opacity-80`}
          />
          <div className="md:w-2/3 space-y-2.5 relative z-10">
            <span
              className={`text-xs font-mono font-bold tracking-widest uppercase ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              EARLY ACCESS
            </span>
            <h2
              className={`heading-xeriv text-xl md:text-3xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              احجز مقعدك في الدفعة الأولى عند الإطلاق
            </h2>
            <p className={`leading-relaxed text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              سجّل شركتك في قائمة الوصول المبكر للحصول على أولوية التجربة والاشتراك فور جاهزية النظام.
            </p>
          </div>
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button
              type="button"
              onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
              className={`w-full sm:w-auto font-bold py-3.5 px-7 rounded-2xl flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer text-sm ${
                isLight
                  ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                  : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.3)]'
              }`}
            >
              <Sparkles size={18} className={isLight ? 'text-amber-400' : ''} />
              <span>انضم لقائمة الوصول المبكر</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 5. نافذة التسجيل في الوصول المبكر                                     */}
      {/* ===================================================================== */}
      {consultOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className={`border rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative ${
              isLight
                ? 'bg-white border-slate-200'
                : 'bg-[#080E1C] border-amber-500/30'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div>
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest font-bold ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  PRE-RELEASE PRIORITY LIST
                </span>
                <h3
                  className={`text-lg font-bold mt-0.5 ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  التسجيل في قائمة الوصول المبكر
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConsultOpen(false)}
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <X size={18} />
              </button>
            </div>

            {consultSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div
                  className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  }`}
                >
                  <CheckCircle2 size={30} />
                </div>
                <h4 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  تم تسجيلك في قائمة الأولوية بنجاح
                </h4>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  سنُعلمك فور اكتمال تطوير واختبار{' '}
                  <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>
                    {consultForm.system}
                  </strong>{' '}
                  لمنحك أولوية التجربة والاشتراك.
                </p>
                <button
                  type="button"
                  onClick={() => setConsultOpen(false)}
                  className={`px-6 py-2.5 rounded-xl font-bold text-xs cursor-pointer ${
                    isLight ? 'bg-slate-950 text-white' : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  إغلاق النافذة
                </button>
              </div>
            ) : (
              <form onSubmit={handleConsultSubmit} className="space-y-4">
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    الاسم الكامل أو اسم الشركة
                  </label>
                  <input
                    type="text"
                    required
                    value={consultForm.name}
                    onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                    placeholder="مثال: شركة الأفق للتجارة / أحمد بن علي"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    البريد الإلكتروني أو رقم واتساب
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={consultForm.contact}
                    onChange={(e) => setConsultForm({ ...consultForm, contact: e.target.value })}
                    placeholder="founder@company.com / +213..."
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none text-right ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    النظام المطلوب عند الإطلاق
                  </label>
                  <select
                    value={consultForm.system}
                    onChange={(e) => setConsultForm({ ...consultForm, system: e.target.value })}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  >
                    <option value="XERIV ERP & POS System">XERIV ERP &amp; POS System (قيد التطوير)</option>
                    <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot (قيد التطوير)</option>
                    <option value="Vision & DSP Engines">Vision &amp; DSP Engines (قيد التطوير)</option>
                    <option value="Custom B2B System">طلب تطوير نظام مخصص لشركتي</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    ملاحظات أو متطلبات إضافية (اختياري)
                  </label>
                  <textarea
                    rows={3}
                    value={consultForm.notes}
                    onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })}
                    placeholder="اذكر حجم فريقك أو الميزات التي تهمك أكثر..."
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-950 hover:bg-slate-800 text-white'
                      : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950'
                  }`}
                >
                  <Send size={16} />
                  <span>تأكيد التسجيل في قائمة الأولوية</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Systems;