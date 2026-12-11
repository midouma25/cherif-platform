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
    borderHover: 'hover:border-cyan-400/50 hover:shadow-[0_20px_50px_rgba(34,211,238,0.12)]',
    iconBox: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
    subtitle: 'text-cyan-400/85',
    pill: 'bg-cyan-950/40 text-cyan-300/90 border-cyan-900/50',
    bar: 'from-cyan-400 to-blue-400'
  },
  amber: {
    borderHover: 'hover:border-amber-400/50 hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]',
    iconBox: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    subtitle: 'text-amber-400/85',
    pill: 'bg-amber-950/40 text-amber-300/90 border-amber-900/50',
    bar: 'from-amber-400 to-yellow-300'
  },
  emerald: {
    borderHover: 'hover:border-emerald-400/50 hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)]',
    iconBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    subtitle: 'text-emerald-400/85',
    pill: 'bg-emerald-950/40 text-emerald-300/90 border-emerald-900/50',
    bar: 'from-emerald-400 to-cyan-400'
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

/* خلفية حركية مدمجة تعمل تلقائياً عندما لا يكون هناك فيديو مرفوع لمنفذ vault_hero */
const VaultAmbientBackdrop = () => (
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

    {/* هالات إضاءة ذهبية وسماوية نابضة */}
    <div
      className="absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full bg-amber-500/20 blur-[130px]"
      style={{ animation: 'vaultPulseGlow 7s ease-in-out infinite' }}
    />
    <div
      className="absolute bottom-1/4 left-1/4 w-[440px] h-[440px] rounded-full bg-cyan-500/15 blur-[130px]"
      style={{ animation: 'vaultPulseGlow 9s ease-in-out infinite 2s' }}
    />

    {/* حلقات الخزنة الهندسية الدوارة */}
    <div
      className="absolute top-1/2 left-1/2 w-[680px] h-[680px] rounded-full border border-dashed border-amber-400/20"
      style={{ animation: 'vaultSpinSlow 48s linear infinite' }}
    />
    <div
      className="absolute top-1/2 left-1/2 w-[480px] h-[480px] rounded-full border border-cyan-400/15"
      style={{ animation: 'vaultSpinReverse 34s linear infinite' }}
    />

    {/* شعاع مسح تشفيري متحرك */}
    <div
      className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-transparent via-amber-400/10 to-transparent"
      style={{ animation: 'vaultScanSweep 8s linear infinite' }}
    />
  </div>
);

const Vault = () => {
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
    <div className="min-h-screen bg-[#030712] text-slate-100 relative overflow-hidden" dir="rtl">
      {/* ===================================================================== */}
      {/* 1. خزنة الاعتمادات الرقمية (Cryptographic Sanctum + Live SHA-256)     */}
      {/* ===================================================================== */}
      <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden pt-28 pb-16 border-b border-white/[0.07]">
        {/* الفيديو الحي من AutoFactory مع خلفية حركية مدمجة كبديل فوري */}
        <XerivDynamicSlot
          slotId="vault_hero"
          variant="background"
          className="absolute inset-0 w-full h-full object-cover opacity-45 mix-blend-screen pointer-events-none"
          fallback={<VaultAmbientBackdrop />}
        />

        {/* شبكة ذهبية دقيقة وأقنعة قراءة */}
        <div
          className="absolute inset-0 opacity-[0.13] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.16) 1px, transparent 1px)',
            backgroundSize: '46px 46px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#030712]/90 via-[#030712]/72 to-[#030712]/82 pointer-events-none" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* العمود الأيمن (7 أعمدة): ميثاق الاعتماد الهندسي */}
          <div className="lg:col-span-7 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-mono font-black tracking-widest uppercase backdrop-blur-xl">
              <ShieldCheck size={15} className="text-amber-400" />
              <span>XERIV VAULT // CRYPTOGRAPHIC CREDENTIALS</span>
            </div>

            <h1 className="heading-xeriv text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.15] tracking-tight">
              الشهادات المهنية الخارقة، <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-cyan-300">
                تُبنى بالإتقان لا بالاستعجال.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 max-w-2xl leading-relaxed font-medium">
              منظومة اعتمادات هندسية في <strong className="text-white">XERIV Vault</strong>؛ لا تُمنح مقابل مشاهدة فيديوهات، بل بعد تسليم نظام إنتاجي متكامل واجتياز مراجعة معمارية موثقة ببصمة تشفيرية.
            </p>

            {/* أوسمة المعايير */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 border border-amber-500/25 text-xs font-bold text-amber-200">
                <KeyRound size={14} className="text-amber-400" />
                بصمة تحقق SHA-256
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 border border-white/10 text-xs font-bold text-slate-200">
                <Code2 size={14} className="text-cyan-400" />
                تقييم مبني على الكود الإنتاجي
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 border border-white/10 text-xs font-bold text-slate-200">
                <Lock size={14} className="text-emerald-400" />
                03 مسارات اعتماد متخصصة
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('vault-tracks')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 px-8 py-4 rounded-2xl font-black text-sm inline-flex items-center gap-2 transition-all shadow-[0_0_35px_rgba(245,158,11,0.3)] hover:scale-[1.02] cursor-pointer"
              >
                <span>استكشف مسارات الاعتماد</span>
                <ChevronDown size={18} />
              </button>

              <Link
                to="/forge"
                className="bg-slate-950/85 hover:bg-slate-900 text-slate-100 border border-white/15 hover:border-amber-400/50 px-8 py-4 rounded-2xl font-black text-sm inline-flex items-center gap-2 transition-all backdrop-blur-xl"
              >
                <GraduationCap size={17} className="text-amber-400" />
                <span>ابدأ التحضير في Forge</span>
              </Link>
            </div>
          </div>

          {/* العمود الأيسر (5 أعمدة): مدقق الشهادات التشفيري الحي (SHA-256 Verifier) */}
          <div className="lg:col-span-5">
            <div className="bg-[#070B16]/95 backdrop-blur-2xl border border-amber-500/30 rounded-3xl p-6 shadow-[0_25px_75px_rgba(0,0,0,0.85)] space-y-5 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              <div className="flex items-center justify-between border-b border-slate-800/90 pb-3.5">
                <div className="flex items-center gap-2">
                  <Fingerprint size={17} className="text-amber-400" />
                  <span className="text-xs font-mono font-black text-white uppercase" dir="ltr">
                    VAULT CREDENTIAL VERIFIER
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                  WEB CRYPTO LIVE
                </span>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-400">
                  أدخل معرّف الشهادة أو جرّب نموذجاً للمعاينة:
                </label>
                <div className="relative">
                  <SearchCheck
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={credentialInput}
                    onChange={(e) => setCredentialInput(e.target.value)}
                    placeholder="XRV-AI-01-2026-0042"
                    className="w-full bg-[#030712] border border-slate-800 focus:border-amber-400 rounded-xl pl-10 pr-3.5 py-3 text-xs font-mono text-white outline-none transition-colors"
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
                          ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {sample.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* نتيجة الفحص والبصمة التشفيرية الحية */}
              <div className="bg-[#040812] border border-slate-800/90 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px]" dir="ltr">
                  <span className="font-mono text-slate-500">STATUS:</span>
                  {matchedSample ? (
                    <span className="font-mono font-black text-emerald-400">
                      ● {matchedSample.status}
                    </span>
                  ) : (
                    <span className="font-mono font-bold text-amber-300">
                      ● PRE-LAUNCH SANDBOX HASH
                    </span>
                  )}
                </div>

                {matchedSample && (
                  <div className="text-xs font-bold text-white border-t border-slate-800/70 pt-2.5">
                    المسار المعتمد:{' '}
                    <span className="text-amber-300 font-mono" dir="ltr">
                      {matchedSample.track}
                    </span>
                  </div>
                )}

                <div className="space-y-1 pt-1" dir="ltr">
                  <span className="text-[10px] font-mono text-slate-500 block">
                    SHA-256 SIGNATURE DIGEST:
                  </span>
                  <p className="text-[10px] font-mono text-cyan-300/90 break-all bg-slate-950/90 p-2.5 rounded-xl border border-white/[0.06] leading-relaxed">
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
              className="p-6 rounded-3xl bg-[#080E1C] border border-white/[0.08] space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                <ShieldCheck size={17} />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* =================================================================== */}
        {/* 2. معاينة الشهادات قيد الإنجاز                                      */}
        {/* =================================================================== */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <span className="text-xs font-mono font-black text-amber-400 tracking-widest uppercase">
                CERTIFICATION TRACKS
              </span>
              <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5 mt-1">
                <Sparkles size={22} className="text-amber-400" />
                <span>مسارات الاعتماد قيد التطوير حالياً</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                نظرة أولية على الشهادات المهنية التي يجري العمل على استكمال بنيتها التطبيقية ومشاريع التخرج الخاصة بها.
              </p>
            </div>
            <span
              dir="ltr"
              className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3.5 py-1.5 rounded-xl"
            >
              STATUS: IN_ENGINEERING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {UPCOMING_CERTIFICATIONS.map((cert) => {
              const IconComponent = cert.icon;
              const style = ACCENT_STYLES[cert.accent] || ACCENT_STYLES.amber;

              return (
                <div
                  key={cert.code}
                  className={`relative rounded-3xl bg-[#080E1C] border border-white/[0.08] ${style.borderHover} p-7 flex flex-col justify-between space-y-6 overflow-hidden group transition-all duration-300`}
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
                        className="font-mono text-[11px] font-bold text-slate-300 bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg"
                      >
                        {cert.code}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="heading-xeriv text-lg font-black text-white leading-snug">
                        {cert.title}
                      </h3>
                      <p dir="ltr" className={`text-[11px] font-mono text-right ${style.subtitle}`}>
                        {cert.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{cert.description}</p>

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

                  <div className="space-y-3 pt-4 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-bold flex items-center gap-1.5">
                        <Lock size={12} className="text-amber-400" />
                        <span>قيد الإنجاز والاختبار</span>
                      </span>
                      <span className="font-mono font-bold text-amber-300">{cert.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/[0.05]">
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
          <div className="lg:col-span-6 rounded-3xl bg-[#080E1C] border border-white/[0.08] p-7 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
                <Bell size={15} />
                <span>قائمة الأولوية عند الافتتاح</span>
              </div>
              <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white">
                كن أول من يعلم فور إطلاق أول شهادة مهنية
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                سجّل بريدك الإلكتروني ليصلك إشعار مباشر عند فتح باب التقديم لأول دفعة اعتماد في
                XERIV Vault.
              </p>
            </div>

            {subscribed ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                <CheckCircle2 size={18} className="shrink-0" />
                <span>تم تسجيل اهتمامك بنجاح. سنُعلمك فور جاهزية أول شهادة مهنية.</span>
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
                  className="flex-1 px-4 py-3.5 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs sm:text-sm transition-all shrink-0 shadow-[0_0_25px_rgba(245,158,11,0.25)] cursor-pointer"
                >
                  أعلمني عند الإطلاق
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-cyan-950/35 via-[#080E1C] to-[#050A14] border border-cyan-500/25 p-7 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-2.5">
              <span className="text-xs font-mono font-black text-cyan-400 uppercase tracking-wider">
                START PREPARING NOW
              </span>
              <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white">
                ابنِ مهارتك التطبيقية ريثما تكتمل الشهادات
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                جميع الكورسات التطبيقية المتدرجة ومخططات بناء الأنظمة المتاحة حالياً في المنصة
                تُعدّك عملياً لاجتياز مشاريع التخرج الخاصة بشهادات Vault مستقبلاً.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/forge"
                className="px-4 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.25)]"
              >
                <GraduationCap size={17} />
                <span>مختبر XERIV Forge</span>
                <ArrowUpLeft size={14} />
              </Link>
              <Link
                to="/decks"
                className="px-4 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-900 border border-slate-700 hover:border-cyan-500/40 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <GalleryHorizontalEnd size={16} className="text-cyan-400" />
                <span>الكورسات التطبيقية Decks</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Vault;