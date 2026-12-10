import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Server,
  MonitorSmartphone,
  Calendar,
  CheckCircle,
  Hexagon,
  Loader2,
  X,
  Send,
  CheckCircle2
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import XerivPageHero from '../components/XerivPageHero';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const SLOT_BY_PRODUCT_ID = {
  'default-1': 'systems_enterprise',
  'default-2': 'systems_fintech',
  'default-3': 'systems_vision'
};

const defaultProducts = [
  {
    _id: 'default-1',
    title: 'XERIV ERP & POS System',
    category: 'Desktop / Enterprise',
    tech: ['Electron', 'React', 'SQLite', 'Tailwind'],
    results: 'سرعة تنفيذ 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).',
    desc: 'نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات. يتميز بمحرك قيود مخصص، قاعدة بيانات محلية فائقة السرعة، وتصميم زجاجي يسهل استخدامه.',
    iconType: 'erp',
    authorName: 'XERIV Core',
    telemetryLabel: 'LEDGER ENGINE // 0.1s LATENCY'
  },
  {
    _id: 'default-2',
    title: 'Phoenix Algorithmic Bot',
    category: 'FinTech / Quantitative AI',
    tech: ['Python', 'XGBoost', 'Binance API', 'MQL5'],
    results: 'أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.',
    desc: 'بوت تداول خوارزمي متقدم يعمل على تحليل البيانات الزمنية وتنفيذ أوامر التداول آلياً بناءً على مؤشرات زلازل الأسعار وإدارة مخاطر صارمة.',
    iconType: 'bot',
    authorName: 'XERIV Core',
    telemetryLabel: 'EXECUTION CORE // 20ms TICK'
  },
  {
    _id: 'default-3',
    title: 'Vision & DSP Engines',
    category: 'AI Integration / Vision',
    tech: ['OpenCV', 'MediaPipe', 'Node.js', 'Python'],
    results: 'دقة 99% في التعرف على الإيماءات وتحليل الإشارات المعقدة.',
    desc: 'محركات ذكاء اصطناعي مخصصة قادرة على قراءة حركات الجسم في الوقت الفعلي، ومعالجة الصوت الرقمي المتقدم للأنظمة الأمنية والطبية.',
    iconType: 'ai',
    authorName: 'XERIV Core',
    telemetryLabel: 'NEURAL PIPELINE // 99.2% PRECISION'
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
        {product.telemetryLabel || 'XERIV // PRODUCTION_BUILD'}
      </span>
      <span className="text-emerald-400">● ONLINE</span>
    </div>

    <div className="relative z-10 my-auto flex items-center justify-center">
      <div className="px-4 py-2 rounded-xl bg-slate-950/85 border border-white/10 text-center">
        <p className="text-[11px] font-mono text-slate-300" dir="ltr">
          {product.title}
        </p>
        <p className="text-[10px] text-slate-500 mt-0.5">Demo Showcase Viewport</p>
      </div>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500"
      dir="ltr"
    >
      <span>ARCH: SOVEREIGN_B2B</span>
      <span>16:9 HD</span>
    </div>
  </div>
);

const Systems = () => {
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(true);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultForm, setConsultForm] = useState({
    name: '',
    contact: '',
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
      {/* ========================================= */}
      {/* 1. الواجهة السينمائية لصفحة الأنظمة       */}
      {/* ========================================= */}
      <XerivPageHero
        slotId="systems_hero"
        accent="cyan"
        badge="XERIV SYSTEMS // ENTERPRISE B2B ARSENAL"
        titleLine1="نحن لا نكتب الكود فحسب،"
        titleLine2="نهندس أنظمة تضاعف أرباحك."
        description="ترسانة برمجيات مؤسسية مصممة بمعايير هندسية صارمة لدفع شركاتك إلى أقصى درجات الأتمتة، السرعة، والموثوقية التشغيلية."
        primaryAction={{
          label: 'استعرض ترسانة الأنظمة',
          onClick: () =>
            document.getElementById('systems-arsenal')?.scrollIntoView({ behavior: 'smooth' }),
          icon: 'down'
        }}
        secondaryAction={{
          label: 'احجز جلسة استشارية',
          onClick: () => {
            setConsultSubmitted(false);
            setConsultOpen(true);
          }
        }}
        telemetry={[
          {
            label: 'Local Response',
            value: '< 0.1s',
            sublabel: 'استجابة فورية للمعاملات والقيود',
            accent: 'cyan'
          },
          {
            label: 'Production Systems',
            value: String(products.length).padStart(2, '0'),
            sublabel: 'أنظمة مؤسسية جاهزة للنشر',
            accent: 'indigo'
          },
          {
            label: 'Offline Resilience',
            value: '99.9%',
            sublabel: 'عمل متواصل دون انقطاع الشبكة',
            accent: 'emerald'
          },
          {
            label: 'Security Core',
            value: 'RBAC',
            sublabel: 'تشفير وصلاحيات مؤسسية متقدمة',
            accent: 'amber'
          }
        ]}
      />

      {/* ========================================= */}
      {/* 2. ترسانة الأنظمة والبرمجيات              */}
      {/* ========================================= */}
      <div
        id="systems-arsenal"
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-16 relative z-10 border-t border-white/[0.06]"
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <Hexagon className="text-cyan-400" size={24} />
              <h2 className="heading-xeriv text-2xl font-black text-white">
                ترسانة الأنظمة والبرمجيات (Software Arsenal)
              </h2>
            </div>
            {loading && <Loader2 size={20} className="animate-spin text-cyan-400" />}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {products.map((product) => {
              const slotId = product.slotId || SLOT_BY_PRODUCT_ID[product._id];

              return (
                <div
                  key={product._id}
                  className="bg-[#080E1C] border border-white/[0.08] hover:border-cyan-500/50 rounded-3xl p-6 sm:p-7 transition-all duration-300 group flex flex-col h-full relative overflow-hidden hover:shadow-[0_20px_50px_rgba(6,182,212,0.12)]"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* الرأس: الأيقونة والتصنيف */}
                  <div className="flex justify-between items-center mb-5 relative z-10">
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl">
                      {renderIcon(product.iconType)}
                    </div>
                    <span className="text-[10px] font-mono font-black tracking-wider uppercase text-cyan-300 bg-cyan-950/40 px-3 py-1.5 rounded-full border border-cyan-500/25">
                      {product.category}
                    </span>
                  </div>

                  {/* مسرح العرض البصري 16:9 لكل نظام */}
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

                  {/* العنوان والوصف */}
                  <div className="space-y-2 mb-6 flex-grow relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white group-hover:text-cyan-200 transition-colors">
                        {product.title}
                      </h3>
                    </div>
                    {product.authorName && (
                      <p className="text-[11px] font-mono text-cyan-400/80">
                        بواسطة: {product.authorName}
                      </p>
                    )}
                    <p className="text-slate-400 text-sm leading-[1.8] pt-1">{product.desc}</p>
                  </div>

                  {/* مؤشر الأداء والتقنيات */}
                  <div className="space-y-4 mt-auto relative z-10">
                    <div className="bg-[#040812] border border-emerald-500/20 rounded-2xl p-4 flex items-start gap-3">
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
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================= */}
        {/* 3. دعوة الاستشارة الهندسية                */}
        {/* ========================================= */}
        <div className="bg-gradient-to-br from-[#080E1C] via-[#0B172A] to-[#071122] border border-cyan-500/30 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_25px_70px_rgba(0,0,0,0.65)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" />
          <div className="md:w-2/3 space-y-3 relative z-10">
            <span className="text-xs font-mono font-black text-cyan-400 tracking-widest uppercase">
              XERIV ENTERPRISE CONSULTING
            </span>
            <h2 className="heading-xeriv text-2xl md:text-4xl font-black text-white leading-tight">
              هل يواجه مشروعك تعقيدات هندسية؟
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              احجز جلسة استشارية تقنية لنناقش المعمارية البرمجية الصحيحة لمشروعك، وكيف نحوله إلى نظام إنتاجي قوي قابل للتوسع.
            </p>
          </div>
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button
              onClick={() => {
                setConsultSubmitted(false);
                setConsultOpen(true);
              }}
              className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:scale-[1.02] cursor-pointer"
            >
              <Calendar size={20} />
              <span>احجز مكالمة استشارية</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* 4. نافذة حجز الاستشارة التقنية            */}
      {/* ========================================= */}
      {consultOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#080E1C] border border-cyan-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                  ARCHITECTURE SESSION
                </span>
                <h3 className="text-xl font-black text-white mt-0.5">
                  طلب جلسة استشارية مع فريق XERIV
                </h3>
              </div>
              <button
                onClick={() => setConsultOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            {consultSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={30} />
                </div>
                <h4 className="text-lg font-black text-white">تم استلام طلبك بنجاح</h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  سيتواصل معك مهندس المعمارية المختص بـ{' '}
                  <strong className="text-cyan-300">{consultForm.system}</strong> عبر وسيلة التواصل المسجلة خلال 24 ساعة.
                </p>
                <button
                  onClick={() => setConsultOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs"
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
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-cyan-400 px-4 py-3 text-sm text-white outline-none"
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
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-cyan-400 px-4 py-3 text-sm text-white outline-none text-right"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    النظام أو المسار المطلوب
                  </label>
                  <select
                    value={consultForm.system}
                    onChange={(e) => setConsultForm({ ...consultForm, system: e.target.value })}
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-cyan-400 px-4 py-3 text-sm text-white outline-none"
                  >
                    <option value="XERIV ERP & POS System">XERIV ERP & POS System</option>
                    <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot</option>
                    <option value="Vision & DSP Engines">Vision & DSP Engines</option>
                    <option value="Custom SaaS / Enterprise Architecture">
                      تطوير نظام مخصص بالكامل (Custom B2B)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    وصف موجز للمتطلبات التقنية
                  </label>
                  <textarea
                    rows={3}
                    value={consultForm.notes}
                    onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })}
                    placeholder="اشرح باختصار حجم العمليات أو الميزات المطلوبة..."
                    className="w-full rounded-xl bg-[#030712] border border-slate-800 focus:border-cyan-400 px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition"
                >
                  <Send size={16} />
                  <span>إرسال طلب الجلسة الاستشارية</span>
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