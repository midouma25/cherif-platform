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
    syncMode: 'Offline-First Ledger + Fiscal Core',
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
    syncMode: 'SMC / ICT Liquidity Execution Core',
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
    syncMode: 'Edge TensorRT + Signal Pipeline',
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
    desc: 'نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات. يجري تطويره بمحرك قيود مالية ومخزنية دقيق، قاعدة بيانات محلية فائقة السرعة، وواجهة زجاجية احترافية.',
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
    desc: 'بوت تداول خوارزمي قيد التطوير لتحليل البيانات الزمنية وتنفيذ أوامر التداول آلياً بناءً على مؤشرات السيولة وإدارة مخاطر صارمة.',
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
    desc: 'محركات ذكاء اصطناعي مخصصة قيد البحث والتطوير لقراءة حركات الجسم في الوقت الفعلي ومعالجة الإشارات الرقمية للأنظمة الأمنية والطبية.',
    iconType: 'ai',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 40,
    statusLabel: 'مرحلة البحث والتطوير',
    telemetryLabel: 'R&D PIPELINE // 40%'
  }
];

const SystemViewportFallback = ({ product }) => (
  <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.08] bg-gradient-to-br from-[#060C1A] via-[#040812] to-[#02050B] p-4 flex flex-col justify-between select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
        backgroundSize: '22px 22px'
      }}
    />
    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-cyan-400"
      dir="ltr"
    >
      <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25">
        {product.telemetryLabel || 'XERIV // IN_ENGINEERING'}
      </span>
      <span className="text-amber-400 font-bold">● IN DEVELOPMENT</span>
    </div>

    <div className="relative z-10 my-auto flex items-center justify-center">
      <div className="px-4 py-2 rounded-xl bg-slate-950/85 border border-amber-500/25 text-center">
        <p className="text-[11px] font-mono text-slate-200" dir="ltr">
          {product.title}
        </p>
        <p className="text-[10px] text-amber-300/90 mt-0.5">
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
    axios
      .get(`${API_URL}/systems`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setProducts([...res.data.data, ...defaultProducts]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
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
    if (type === 'bot') return <BarChart className="text-blue-400" size={24} strokeWidth={1.6} />;
    if (type === 'ai') return <Server className="text-indigo-400" size={24} strokeWidth={1.6} />;
    return <MonitorSmartphone className="text-cyan-400" size={24} strokeWidth={1.6} />;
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
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ===================================================================== */}
      {/* 1. غرفة العمليات وخارطة التطوير (Asymmetric Engineering Roadmap Hero)  */}
      {/* ===================================================================== */}
      <section className="relative w-full min-h-[92vh] flex items-center overflow-hidden pt-28 pb-16">
        <XerivDynamicSlot
          slotId="systems_hero"
          variant="background"
          className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen pointer-events-none"
          fallback={
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
            >
              <source
                src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4"
                type="video/mp4"
              />
            </video>
          }
        />

        <div
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(34,211,238,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/95 via-[#030712]/75 to-[#030712]/85 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/70 via-transparent to-[#030712] pointer-events-none" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* الجانب الأيمن (7 أعمدة): الخطاب التنفيذي وحالة التطوير */}
          <div className="lg:col-span-7 space-y-7 text-right">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/35 text-cyan-300 text-xs font-mono font-black tracking-widest uppercase backdrop-blur-xl">
                <Cpu size={14} className="text-cyan-400" />
                <span>XERIV SYSTEMS // B2B SUITE</span>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-black backdrop-blur-xl">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>قيد التطوير والاختبار الهندسي</span>
              </div>
            </div>

            <h1 className="heading-xeriv text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.15] tracking-tight">
              نحن لا نكتب الكود فحسب، <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-300 via-sky-400 to-blue-500">
                نهندس أنظمة تضاعف أرباحك.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 max-w-2xl leading-relaxed font-medium">
              ترسانة برمجيات مؤسسية تجري هندستها وبناؤها حالياً بمعايير صارمة للأتمتة والسرعة. استعرض تفاصيل الأنظمة القادمة وسجّل في <strong className="text-white">قائمة الوصول المبكر</strong> للحصول على أولوية التشغيل عند الإطلاق.
            </p>

            {/* مؤشرات المعايير الهندسية */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-bold text-slate-200">
                <Zap size={14} className="text-cyan-400" />
                استجابة مستهدفة &lt; 0.1s
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-bold text-slate-200">
                <Shield size={14} className="text-emerald-400" />
                معمارية Offline-First
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-amber-500/25 text-xs font-bold text-amber-200">
                <Wrench size={14} className="text-amber-400" />
                مراحل البناء النهائية
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() =>
                  document.getElementById('systems-arsenal')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all shadow-[0_0_35px_rgba(34,211,238,0.35)] hover:scale-[1.02] cursor-pointer"
              >
                <span>استعرض الأنظمة قيد التطوير ({products.length})</span>
                <ChevronDown size={18} />
              </button>

              <button
                onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
                className="bg-slate-950/85 hover:bg-slate-900 text-slate-100 border border-amber-500/40 hover:border-amber-400 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all backdrop-blur-xl cursor-pointer"
              >
                <Sparkles size={17} className="text-amber-400" />
                <span>احجز أولوية الوصول المبكر</span>
              </button>
            </div>
          </div>

          {/* الجانب الأيسر (5 أعمدة): محاكي متابعة تقدم البناء الهندسي */}
          <div className="lg:col-span-5">
            <div className="bg-[#070D1A]/90 backdrop-blur-2xl border border-cyan-500/25 rounded-3xl p-6 shadow-[0_25px_70px_rgba(0,0,0,0.8)] space-y-5 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              <div className="flex items-center justify-between border-b border-slate-800/90 pb-3.5">
                <div className="flex items-center gap-2">
                  <Gauge size={16} className="text-cyan-400" />
                  <span className="text-xs font-mono font-black text-white uppercase" dir="ltr">
                    ENGINEERING PROGRESS MONITOR
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  IN_DEVELOPMENT
                </span>
              </div>

              {/* أزرار التبديل بين الأنظمة */}
              <div className="grid grid-cols-3 gap-2 bg-[#030712] p-1.5 rounded-2xl border border-slate-800/80">
                {HERO_INSPECTOR_NODES.map((node, idx) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeIdx(idx)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-mono font-black transition-all cursor-pointer ${
                      activeNodeIdx === idx
                        ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                        : 'text-slate-400 hover:text-white'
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
                    <p className="text-[10px] font-mono text-cyan-400" dir="ltr">
                      {selectedNode.code}
                    </p>
                    <h3 className="text-lg font-black text-white mt-0.5" dir="ltr">
                      {selectedNode.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2.5 py-1 rounded-lg shrink-0">
                    {selectedNode.progress}% مكتمل
                  </span>
                </div>

                {/* شريط تقدم البناء */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock size={12} className="text-amber-400" /> {selectedNode.stage}
                    </span>
                    <span className="font-mono text-amber-300 font-bold">
                      {selectedNode.progress}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/[0.06]">
                    <div
                      className="h-full bg-gradient-to-l from-amber-400 to-cyan-400 rounded-full transition-all duration-500"
                      style={{ width: `${selectedNode.progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3" dir="ltr">
                  <div className="bg-[#040812] border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[10px] font-mono text-slate-500 block">TARGET LATENCY</span>
                    <span className="text-base font-black font-mono text-cyan-300 mt-0.5 block">
                      {selectedNode.latency}
                    </span>
                  </div>
                  <div className="bg-[#040812] border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[10px] font-mono text-slate-500 block">THROUGHPUT</span>
                    <span className="text-sm font-black font-mono text-white mt-1 block">
                      {selectedNode.throughput}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {selectedNode.metrics.map((m, i) => (
                    <div
                      key={i}
                      className="bg-cyan-950/25 border border-cyan-500/20 rounded-xl p-3 text-right"
                    >
                      <span className="text-[10px] text-slate-400 block">{m.label}</span>
                      <span className="text-xs font-black text-cyan-300 mt-0.5 block">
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
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-20 relative z-10 border-t border-white/[0.06]"
      >
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <Hexagon className="text-cyan-400" size={24} />
              <div>
                <h2 className="heading-xeriv text-2xl font-black text-white">
                  خارطة الأنظمة والبرمجيات (Software Arsenal)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  جميع الأنظمة أدناه تخضع حالياً للتطوير والاختبار المعماري قبل فتح باب البيع التجاري.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5">
                <Wrench size={13} />
                <span>المنتجات قيد التطوير حالياً</span>
              </span>
              {loading && <Loader2 size={20} className="animate-spin text-cyan-400" />}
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
                  className="bg-[#080E1C] border border-white/[0.08] hover:border-cyan-500/50 rounded-3xl p-6 sm:p-7 transition-all duration-300 group flex flex-col h-full relative overflow-hidden hover:shadow-[0_20px_50px_rgba(6,182,212,0.12)]"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

                  <div className="flex justify-between items-center gap-2 mb-5 relative z-10">
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl">
                      {renderIcon(product.iconType)}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="text-[10px] font-mono font-black tracking-wider uppercase text-cyan-300 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-500/25">
                        {product.category}
                      </span>
                      {isInDev && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-300 bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 rounded-full">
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
                        fallback={<SystemViewportFallback product={product} />}
                      />
                    ) : (
                      <SystemViewportFallback product={product} />
                    )}
                  </div>

                  <div className="space-y-2 mb-6 flex-grow relative z-10">
                    <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white group-hover:text-cyan-200 transition-colors">
                      {product.title}
                    </h3>
                    {product.authorName && (
                      <p className="text-[11px] font-mono text-cyan-400/80">
                        فريق الهندسة: {product.authorName}
                      </p>
                    )}
                    <p className="text-slate-400 text-sm leading-[1.8] pt-1">{product.desc}</p>
                  </div>

                  <div className="space-y-4 mt-auto relative z-10">
                    {/* شريط نسبة الإنجاز */}
                    {isInDev && (
                      <div className="bg-[#040812] border border-amber-500/20 rounded-2xl p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-amber-300 font-bold flex items-center gap-1.5">
                            <Wrench size={12} />
                            <span>{product.statusLabel || 'قيد التطوير والاختبار'}</span>
                          </span>
                          <span className="font-mono font-bold text-amber-300">{progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-l from-amber-400 to-cyan-400 rounded-full"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="bg-[#040812] border border-emerald-500/20 rounded-2xl p-3.5 flex items-start gap-3">
                      <CheckCircle className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                      <span className="text-xs font-bold text-slate-200 leading-relaxed">
                        {product.results}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/70">
                      {normalizeTech(product.tech).map((t, index) => (
                        <span
                          key={index}
                          className="text-[10px] font-mono text-cyan-200/80 bg-cyan-950/35 px-2.5 py-1 rounded-md border border-cyan-900/50"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => openEarlyAccessModal(product.title, 'early_access')}
                      className="w-full py-3 rounded-xl bg-slate-950 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 hover:border-cyan-400 font-black text-xs transition-all cursor-pointer"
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
            <span className="text-xs font-mono font-black text-cyan-400 uppercase tracking-widest">
              ARCHITECTURAL BENCHMARK
            </span>
            <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white">
              لماذا نبني أنظمة XERIV بمعايير تختلف عن الحلول التقليدية؟
            </h2>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#080E1C]">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#050A14] text-xs font-black">
                  <th className="p-5 text-slate-400">المعيار الهندسي</th>
                  <th className="p-5 text-cyan-300">منظومة XERIV Sovereign</th>
                  <th className="p-5 text-slate-500">الأنظمة التقليدية في السوق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs sm:text-sm">
                {BENCHMARK_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-5 font-bold text-white">{row.metric}</td>
                    <td className="p-5 text-emerald-300 font-bold">{row.xeriv}</td>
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
        <div className="bg-gradient-to-br from-[#080E1C] via-[#0B172A] to-[#071122] border border-amber-500/30 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_25px_70px_rgba(0,0,0,0.65)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />
          <div className="md:w-2/3 space-y-3 relative z-10">
            <span className="text-xs font-mono font-black text-amber-400 tracking-widest uppercase">
              EARLY ACCESS & CUSTOM ENGINEERING
            </span>
            <h2 className="heading-xeriv text-2xl md:text-4xl font-black text-white leading-tight">
              احجز مكانك في الدفعة الأولى عند اكتمال التطوير
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              سجّل شركتك في قائمة الوصول المبكر للحصول على خصم الشركاء المؤسسين فور جاهزية النظام، أو تواصل معنا لمناقشة تطوير حل برمجي مخصص لاحتياجاتك.
            </p>
          </div>
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button
              onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
              className="w-full sm:w-auto bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:scale-[1.02] cursor-pointer"
            >
              <Sparkles size={20} />
              <span>انضم لقائمة الوصول المبكر</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 5. نافذة التسجيل في الوصول المبكر أو طلب تطوير مخصص                   */}
      {/* ===================================================================== */}
      {consultOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#080E1C] border border-amber-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest">
                  PRE-RELEASE PRIORITY LIST
                </span>
                <h3 className="text-xl font-black text-white mt-0.5">
                  التسجيل في قائمة الوصول المبكر
                </h3>
              </div>
              <button
                onClick={() => setConsultOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {consultSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={30} />
                </div>
                <h4 className="text-lg font-black text-white">تم تسجيلك في قائمة الأولوية بنجاح</h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  سنُعلمك فور اكتمال تطوير واختبار{' '}
                  <strong className="text-amber-300">{consultForm.system}</strong> لمنحك أولوية التجربة والاشتراك.
                </p>
                <button
                  onClick={() => setConsultOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  إغلاق النافذة
                </button>
              </div>
            ) : (
              <form onSubmit={handleConsultSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    الاسم الكامل أو اسم الشركة
                  </label>
                  <input
                    type="text"
                    required
                    value={consultForm.name}
                    onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                    placeholder="مثال: شركة الأفق للتجارة / أحمد بن علي"
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-amber-400 px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    البريد الإلكتروني أو رقم واتساب
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={consultForm.contact}
                    onChange={(e) => setConsultForm({ ...consultForm, contact: e.target.value })}
                    placeholder="founder@company.com / +213..."
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-amber-400 px-4 py-3 text-sm text-white outline-none text-right"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    النظام المطلوب عند الإطلاق
                  </label>
                  <select
                    value={consultForm.system}
                    onChange={(e) => setConsultForm({ ...consultForm, system: e.target.value })}
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-amber-400 px-4 py-3 text-sm text-white outline-none"
                  >
                    <option value="XERIV ERP & POS System">XERIV ERP & POS System (قيد التطوير)</option>
                    <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot (قيد التطوير)</option>
                    <option value="Vision & DSP Engines">Vision & DSP Engines (قيد التطوير)</option>
                    <option value="Custom B2B System">طلب تطوير نظام مخصص لشركتي</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    ملاحظات أو متطلبات إضافية (اختياري)
                  </label>
                  <textarea
                    rows={3}
                    value={consultForm.notes}
                    onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })}
                    placeholder="اذكر حجم فريقك أو الميزات التي تهمك أكثر..."
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-amber-400 px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer"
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