import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  GraduationCap,
  GalleryHorizontalEnd,
  CheckCircle2,
  Cpu,
  Layers,
  Workflow,
  Bell,
  ArrowUpLeft,
  Code2,
  KeyRound,
  Fingerprint,
  ChevronDown,
  SearchCheck
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const UPCOMING_CERTIFICATIONS = [
  {
    code: 'XRV-AI-01',
    title: 'مهندس أنظمة ووكلاء الذكاء الاصطناعي المستقلة',
    subtitle: 'Autonomous AI Systems & Multi-Model Routing Architect',
    description:
      'اعتماد هندسي يثبت القدرة على تصميم وبناء وكلاء ذكاء اصطناعي هجينين، إدارة الذاكرة، وتوجيه النماذج في بيئات الإنتاج الحقيقية.',
    deliverables: ['Multi-Agent Orchestrator', 'Memory & Context Engine', 'Production Guardrails'],
    icon: Cpu,
    accent: 'cyan',
    progress: 65
  },
  {
    code: 'XRV-SAAS-02',
    title: 'معماري منصات SaaS الإنتاجية المتكاملة',
    subtitle: 'Full-Stack Production SaaS & Multi-Tenant Architect',
    description:
      'شهادة تطبيقية مبنية على تسليم نظام متكامل من الصفر يشمل البنية التحتية، الأمان، الفوترة، وقابلية التوسع العالية.',
    deliverables: ['Multi-Tenant Isolation', 'RBAC & Audit Ledgers', 'Automated Billing'],
    icon: Layers,
    accent: 'amber',
    progress: 45
  },
  {
    code: 'XRV-AUTO-03',
    title: 'خبير الأتمتة الهندسية وهندسة البيانات',
    subtitle: 'Enterprise Automation & Data Pipeline Specialist',
    description:
      'اعتماد متخصص في بناء مصانع الأتمتة الذكية، ربط واجهات البرمجة المعقدة، وتحويل العمليات اليدوية إلى أنظمة ذاتية التشغيل.',
    deliverables: ['Event-Driven Pipelines', 'API Integration Mesh', 'Self-Healing Workers'],
    icon: Workflow,
    accent: 'emerald',
    progress: 30
  }
];

const STANDARDS = [
  {
    title: 'لا شهادات حضور شكلية',
    detail: 'كل شهادة تتطلب بناء مشروع إنتاجي حقيقي واجتياز مراجعة معمارية صارمة.'
  },
  {
    title: 'تحقق رقمي موثق SHA-256',
    detail: 'معرّف تحقق فريد وبصمة تشفيرية لكل شهادة تثبت المهارات الهندسية الفعلية أمام الشركات.'
  },
  {
    title: 'تحديث مستمر للمعايير',
    detail: 'مناهج مصممة وفق أحدث تقنيات الإنتاج وليس المحتوى النظري التقليدي.'
  }
];

const SAMPLE_CREDENTIALS = [
  {
    id: 'XRV-AI-01-2026-0042',
    track: 'Autonomous AI Systems Architect',
    status: 'SPECIMEN // VALIDATED'
  },
  {
    id: 'XRV-SAAS-02-2026-0108',
    track: 'Full-Stack Production SaaS Architect',
    status: 'SPECIMEN // VALIDATED'
  }
];

const ACCENT_STYLES = {
  cyan: {
    dark: {
      borderHover: 'hover:border-cyan-400/50 hover:shadow-[0_20px_50px_rgba(34,211,238,0.12)]',
      iconBox: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
      subtitle: 'text-cyan-400/85',
      pill: 'bg-cyan-950/40 text-cyan-300/90 border-cyan-900/50',
      bar: 'from-cyan-400 to-blue-400'
    },
    light: {
      borderHover: 'hover:border-cyan-500/60 hover:shadow-[0_18px_45px_rgba(8,145,178,0.1)]',
      iconBox: 'bg-cyan-50 border-cyan-200 text-cyan-700',
      subtitle: 'text-cyan-700',
      pill: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      bar: 'from-cyan-600 to-blue-600'
    }
  },
  amber: {
    dark: {
      borderHover: 'hover:border-amber-400/50 hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]',
      iconBox: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
      subtitle: 'text-amber-400/85',
      pill: 'bg-amber-950/40 text-amber-300/90 border-amber-900/50',
      bar: 'from-amber-400 to-yellow-300'
    },
    light: {
      borderHover: 'hover:border-amber-500/60 hover:shadow-[0_18px_45px_rgba(217,119,6,0.1)]',
      iconBox: 'bg-amber-50 border-amber-200 text-amber-700',
      subtitle: 'text-amber-700',
      pill: 'bg-amber-50 text-amber-900 border-amber-200',
      bar: 'from-amber-500 to-yellow-500'
    }
  },
  emerald: {
    dark: {
      borderHover: 'hover:border-emerald-400/50 hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)]',
      iconBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
      subtitle: 'text-emerald-400/85',
      pill: 'bg-emerald-950/40 text-emerald-300/90 border-emerald-900/50',
      bar: 'from-emerald-400 to-cyan-400'
    },
    light: {
      borderHover: 'hover:border-emerald-500/60 hover:shadow-[0_18px_45px_rgba(5,150,105,0.1)]',
      iconBox: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      subtitle: 'text-emerald-700',
      pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      bar: 'from-emerald-600 to-cyan-600'
    }
  }
};

const computeSha256Hex = async (text) => {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(text);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
};

const VaultAmbientBackdrop = ({ isLight }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
    <style>{`
      @keyframes vaultSpinSlow {
        from { transform: translate(-50%, -50%) rotate(0deg); }
        to { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes vaultSpinReverse {
        from { transform: translate(-50%, -50%) rotate(360deg); }
        to { transform: translate(-50%, -50%) rotate(0deg); }
      }
      @keyframes vaultPulseGlow {
        0%, 100% { opacity: 0.28; transform: scale(1); }
        50% { opacity: 0.55; transform: scale(1.12); }
      }
      @keyframes vaultScanSweep {
        0% { transform: translateY(-100%); opacity: 0; }
        30% { opacity: 0.45; }
        70% { opacity: 0.45; }
        100% { transform: translateY(100vh); opacity: 0; }
      }
    `}</style>

    <div
      className={`absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] ${
        isLight ? 'bg-amber-400/20' : 'bg-amber-500/20'
      }`}
      style={{ animation: 'vaultPulseGlow 7s ease-in-out infinite' }}
    />
    <div
      className={`absolute bottom-1/4 left-1/4 w-[440px] h-[440px] rounded-full blur-[130px] ${
        isLight ? 'bg-cyan-400/15' : 'bg-cyan-500/15'
      }`}
      style={{ animation: 'vaultPulseGlow 9s ease-in-out infinite 2s' }}
    />

    <div
      className={`absolute top-1/2 left-1/2 w-[680px] h-[680px] rounded-full border border-dashed ${
        isLight ? 'border-amber-500/25' : 'border-amber-400/20'
      }`}
      style={{ animation: 'vaultSpinSlow 48s linear infinite' }}
    />
    <div
      className={`absolute top-1/2 left-1/2 w-[480px] h-[480px] rounded-full border ${
        isLight ? 'border-cyan-600/20' : 'border-cyan-400/15'
      }`}
      style={{ animation: 'vaultSpinReverse 34s linear infinite' }}
    />

    <div
      className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-transparent to-transparent ${
        isLight ? 'via-amber-500/10' : 'via-amber-400/10'
      }`}
      style={{ animation: 'vaultScanSweep 8s linear infinite' }}
    />
  </div>
);

const Vault = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [credentialInput, setCredentialInput] = useState(SAMPLE_CREDENTIALS[0].id);
  const [sha256Digest, setSha256Digest] = useState('');

  useEffect(() => {
    let active = true;
    const clean = credentialInput.trim() || 'XRV-VAULT-ROOT';
    computeSha256Hex(`XERIV_VAULT::${clean}`).then((hex) => {
      if (active) setSha256Digest(hex);
    });
    return () => {
      active = false;
    };
  }, [credentialInput]);

  const matchedSample = SAMPLE_CREDENTIALS.find(
    (item) => item.id.toLowerCase() === credentialInput.trim().toLowerCase()
  );

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-100'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. خزنة الاعتمادات الرقمية (Clean Cryptographic Sanctum Hero)         */}
      {/* ===================================================================== */}
      <section
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 border-b ${
          isLight ? 'border-slate-200' : 'border-white/[0.07]'
        }`}
      >
        {/* الفيديو الحي بوضوح كامل في كلا الوضعين */}
        <XerivDynamicSlot
          slotId="vault_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-95 contrast-[1.06] saturate-[1.1]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
          fallback={<VaultAmbientBackdrop isLight={isLight} />}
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
          {/* العمود الأيمن (7 أعمدة): ميثاق الاعتماد الهندسي المختصر */}
          <div className="lg:col-span-7 space-y-6 text-right">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase backdrop-blur-xl ${
                isLight
                  ? 'bg-white/90 border-slate-300 text-amber-800 shadow-sm'
                  : 'bg-[#030712]/65 border-amber-400/40 text-amber-300'
              }`}
            >
              <ShieldCheck size={15} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
              <span>XERIV VAULT // VERIFIED CREDENTIALS</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
            >
              اعتمادات هندسية موثقة
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-amber-700 to-cyan-700'
                    : 'from-white via-amber-200 to-cyan-300'
                }`}
              >
                تُثبت كفاءتك التقنية ببصمة تشفيرية
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg max-w-2xl leading-[1.8] ${
                isLight
                  ? 'text-slate-800 font-medium bg-white/75 backdrop-blur-md p-4 rounded-2xl border border-white/90 shadow-sm'
                  : 'text-slate-200/95 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
            >
              خزنة شهادات XERIV: اعتمادات مهنية مبنية على تسليم مشاريع إنتاجية حقيقية ومختومة ببصمة SHA-256 غير قابلة للتزوير
            </p>

            {/* أوسمة المعايير */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-amber-50/95 border-amber-300 text-amber-900 shadow-sm'
                    : 'bg-[#030712]/65 border-amber-400/35 text-amber-200'
                }`}
              >
                <KeyRound size={14} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
                بصمة تحقق SHA-256
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-white/90 border-slate-200 text-slate-800 shadow-sm'
                    : 'bg-[#030712]/65 border-white/15 text-slate-100'
                }`}
              >
                <Code2 size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                تقييم مبني على الكود الإنتاجي
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold ${
                  isLight
                    ? 'bg-white/90 border-slate-200 text-slate-800 shadow-sm'
                    : 'bg-[#030712]/65 border-white/15 text-slate-100'
                }`}
              >
                <Lock size={14} className={isLight ? 'text-emerald-700' : 'text-emerald-400'} />
                03 مسارات اعتماد
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('vault-tracks')?.scrollIntoView({ behavior: 'smooth' })
                }
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-gradient-to-l from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.4)]'
                }`}
              >
                <span>استكشف مسارات الاعتماد</span>
                <ChevronDown size={17} />
              </button>

              <Link
                to="/forge"
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all backdrop-blur-xl ${
                  isLight
                    ? 'bg-white/95 hover:bg-white text-slate-900 border border-slate-300 hover:border-amber-500 shadow-sm'
                    : 'bg-[#030712]/70 hover:bg-[#070D19]/90 text-white border border-white/25 hover:border-amber-400/60'
                }`}
              >
                <GraduationCap size={17} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
                <span>ابدأ التحضير في Forge</span>
              </Link>
            </div>
          </div>

          {/* العمود الأيسر (5 أعمدة): مدقق الشهادات التشفيري الحي */}
          <div className="lg:col-span-5">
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

              <div
                className={`flex items-center justify-between border-b pb-3.5 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Fingerprint size={17} className={isLight ? 'text-amber-700' : 'text-amber-400'} />
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      isLight ? 'text-slate-950' : 'text-white'
                    }`}
                    dir="ltr"
                  >
                    CREDENTIAL VERIFIER
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                      : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35'
                  }`}
                >
                  WEB CRYPTO LIVE
                </span>
              </div>

              <div className="space-y-2">
                <label
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-700' : 'text-slate-300'
                  }`}
                >
                  أدخل معرّف الشهادة أو جرّب نموذجاً للمعاينة:
                </label>
                <div className="relative">
                  <SearchCheck
                    size={16}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      isLight ? 'text-amber-700' : 'text-amber-400'
                    }`}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={credentialInput}
                    onChange={(e) => setCredentialInput(e.target.value)}
                    placeholder="XRV-AI-01-2026-0042"
                    className={`w-full border rounded-xl pl-10 pr-3.5 py-3 text-xs font-mono outline-none transition-colors ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-amber-600 text-slate-950'
                        : 'bg-[#030712]/75 border-white/15 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                {/* أزرار نماذج الاختبار السريع */}
                <div className="flex flex-wrap gap-1.5 pt-1" dir="ltr">
                  {SAMPLE_CREDENTIALS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setCredentialInput(sample.id)}
                      className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        credentialInput.trim().toLowerCase() === sample.id.toLowerCase()
                          ? isLight
                            ? 'bg-amber-50 text-amber-900 border-amber-400 font-bold'
                            : 'bg-amber-400/25 text-amber-200 border-amber-400/60'
                          : isLight
                            ? 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-950'
                            : 'bg-[#030712]/65 text-slate-300 border-white/15 hover:text-white'
                      }`}
                    >
                      {sample.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* نتيجة الفحص والبصمة التشفيرية الحية */}
              <div
                className={`border rounded-2xl p-4 space-y-3 ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-[#030712]/65 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]" dir="ltr">
                  <span className="font-mono text-slate-500">STATUS:</span>
                  {matchedSample ? (
                    <span
                      className={`font-mono font-bold ${
                        isLight ? 'text-emerald-700' : 'text-emerald-300'
                      }`}
                    >
                      ● {matchedSample.status}
                    </span>
                  ) : (
                    <span
                      className={`font-mono font-bold ${
                        isLight ? 'text-amber-700' : 'text-amber-300'
                      }`}
                    >
                      ● PRE-LAUNCH SANDBOX HASH
                    </span>
                  )}
                </div>

                {matchedSample && (
                  <div
                    className={`text-xs font-bold border-t pt-2.5 ${
                      isLight
                        ? 'text-slate-900 border-slate-200'
                        : 'text-white border-white/10'
                    }`}
                  >
                    المسار المعتمد:{' '}
                    <span
                      className={`font-mono ${isLight ? 'text-amber-700' : 'text-amber-300'}`}
                      dir="ltr"
                    >
                      {matchedSample.track}
                    </span>
                  </div>
                )}

                <div className="space-y-1 pt-1" dir="ltr">
                  <span className="text-[10px] font-mono text-slate-500 block">
                    SHA-256 SIGNATURE DIGEST:
                  </span>
                  <p
                    className={`text-[10px] font-mono break-all p-2.5 rounded-xl border leading-relaxed ${
                      isLight
                        ? 'text-cyan-900 bg-white border-slate-200'
                        : 'text-cyan-200 bg-[#030712]/80 border-white/10'
                    }`}
                  >
                    {sha256Digest || 'Computing digest...'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        id="vault-tracks"
        className="max-w-7xl mx-auto px-6 py-20 space-y-16 relative z-10"
      >
        {/* شريط المعايير الثلاثة */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-right">
          {STANDARDS.map((item, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-3xl border space-y-2.5 ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.08]'
              }`}
            >
              <div
                className={`flex items-center gap-2 text-xs font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
              >
                <ShieldCheck size={17} />
                <span>{item.title}</span>
              </div>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* =================================================================== */}
        {/* 2. معاينة الشهادات قيد الإنجاز                                      */}
        {/* =================================================================== */}
        <section className="space-y-8">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isLight ? 'border-slate-200' : 'border-white/[0.08]'
            }`}
          >
            <div>
              <span
                className={`text-xs font-mono font-bold tracking-widest uppercase ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                CERTIFICATION TRACKS
              </span>
              <h2
                className={`heading-xeriv text-xl sm:text-2xl font-bold flex items-center gap-2.5 mt-1 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                <Sparkles size={21} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                <span>مسارات الاعتماد قيد التطوير حالياً</span>
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                نظرة أولية على الشهادات المهنية ومشاريع التخرج الخاصة بها
              </p>
            </div>
            <span
              dir="ltr"
              className={`text-xs font-mono font-bold border px-3.5 py-1.5 rounded-xl ${
                isLight
                  ? 'text-amber-800 bg-amber-50 border-amber-200'
                  : 'text-amber-300 bg-amber-500/10 border-amber-500/25'
              }`}
            >
              STATUS: IN_ENGINEERING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {UPCOMING_CERTIFICATIONS.map((cert) => {
              const IconComponent = cert.icon;
              const accentGroup = ACCENT_STYLES[cert.accent] || ACCENT_STYLES.amber;
              const style = isLight ? accentGroup.light : accentGroup.dark;

              return (
                <div
                  key={cert.code}
                  className={`relative rounded-3xl border ${style.borderHover} p-7 flex flex-col justify-between space-y-6 overflow-hidden group transition-all duration-300 ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)]'
                      : 'bg-[#080E1C] border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${style.iconBox}`}
                      >
                        <IconComponent size={22} />
                      </div>
                      <span
                        dir="ltr"
                        className={`font-mono text-[11px] font-bold border px-3 py-1 rounded-lg ${
                          isLight
                            ? 'text-slate-700 bg-slate-50 border-slate-200'
                            : 'text-slate-300 bg-slate-950 border-slate-800'
                        }`}
                      >
                        {cert.code}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3
                        className={`heading-xeriv text-lg font-bold leading-snug ${
                          isLight ? 'text-slate-950' : 'text-white'
                        }`}
                      >
                        {cert.title}
                      </h3>
                      <p dir="ltr" className={`text-[11px] font-mono text-right ${style.subtitle}`}>
                        {cert.subtitle}
                      </p>
                    </div>

                    <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {cert.description}
                    </p>

                    <div className="pt-2 space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                        <Code2 size={12} /> مخرجات التقييم العملي:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cert.deliverables.map((item) => (
                          <span
                            key={item}
                            dir="ltr"
                            className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${style.pill}`}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`space-y-3 pt-4 border-t ${
                      isLight ? 'border-slate-100' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={`font-bold flex items-center gap-1.5 ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        <Lock size={12} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                        <span>قيد الإنجاز والاختبار</span>
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          isLight ? 'text-amber-700' : 'text-amber-300'
                        }`}
                      >
                        {cert.progress}%
                      </span>
                    </div>
                    <div
                      className={`w-full h-2 rounded-full overflow-hidden border ${
                        isLight
                          ? 'bg-slate-100 border-slate-200'
                          : 'bg-slate-950 border-white/[0.05]'
                      }`}
                    >
                      <div
                        className={`h-full bg-gradient-to-l ${style.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${cert.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* =================================================================== */}
        {/* 3. الإشعار عند الإطلاق + التحضير المسبق                            */}
        {/* =================================================================== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <div
            className={`lg:col-span-6 rounded-3xl border p-7 sm:p-9 flex flex-col justify-between space-y-6 ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            <div className="space-y-2.5">
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
              >
                <Bell size={15} />
                <span>قائمة الأولوية عند الافتتاح</span>
              </div>
              <h3
                className={`heading-xeriv text-lg sm:text-xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                كن أول من يعلم فور إطلاق أول شهادة مهنية
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                سجّل بريدك الإلكتروني ليصلك إشعار مباشر عند فتح باب التقديم لأول دفعة اعتماد في XERIV Vault
              </p>
            </div>

            {subscribed ? (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2.5 ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                }`}
              >
                <CheckCircle2 size={18} className="shrink-0" />
                <span>تم تسجيل اهتمامك بنجاح. سنُعلمك فور جاهزية أول شهادة مهنية</span>
              </div>
            ) : (
              <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@domain.com"
                  className={`flex-1 px-4 py-3.5 rounded-xl border text-sm focus:outline-none transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-950 focus:border-amber-600'
                      : 'bg-[#030712] border-slate-800 text-white focus:border-amber-400'
                  }`}
                />
                <button
                  type="submit"
                  className={`px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all shrink-0 cursor-pointer ${
                    isLight
                      ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-sm'
                      : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.25)]'
                  }`}
                >
                  أعلمني عند الإطلاق
                </button>
              </form>
            )}
          </div>

          <div
            className={`lg:col-span-6 rounded-3xl border p-7 sm:p-9 flex flex-col justify-between space-y-6 ${
              isLight
                ? 'bg-gradient-to-br from-cyan-50/80 via-white to-amber-50/50 border-cyan-200 shadow-sm'
                : 'bg-gradient-to-br from-cyan-950/35 via-[#080E1C] to-[#050A14] border-cyan-500/25'
            }`}
          >
            <div className="space-y-2.5">
              <span
                className={`text-xs font-mono font-bold uppercase tracking-wider ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                START PREPARING NOW
              </span>
              <h3
                className={`heading-xeriv text-lg sm:text-xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                ابنِ مهارتك التطبيقية ريثما تكتمل الشهادات
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                الكورسات التطبيقية ومخططات بناء الأنظمة المتاحة حالياً تُعدّك عملياً لاجتياز مشاريع التخرج الخاصة بشهادات Vault مستقبلاً
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/forge"
                className={`px-4 py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-slate-950 hover:bg-cyan-700 text-white shadow-sm'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.25)]'
                }`}
              >
                <GraduationCap size={17} />
                <span>مختبر XERIV Forge</span>
                <ArrowUpLeft size={14} />
              </Link>
              <Link
                to="/decks"
                className={`px-4 py-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-300 hover:border-cyan-600 text-slate-900'
                    : 'bg-slate-950 hover:bg-slate-900 border-slate-700 hover:border-cyan-500/40 text-slate-200'
                }`}
              >
                <GalleryHorizontalEnd
                  size={16}
                  className={isLight ? 'text-cyan-700' : 'text-cyan-400'}
                />
                <span>المسارات التطبيقية Decks</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Vault;