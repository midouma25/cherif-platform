import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ShieldCheck,
  Lock,
  Sparkles,
  GraduationCap,
  GalleryHorizontalEnd,
  CheckCircle2,
  Cpu,
  Layers,
  Workflow,
  Clock,
  Bell,
  ArrowUpLeft
} from 'lucide-react';

const UPCOMING_CERTIFICATIONS = [
  {
    code: 'XRV-AI-01',
    title: 'مهندس أنظمة ووكلاء الذكاء الاصطناعي المستقلة',
    subtitle: 'Autonomous AI Systems & Multi-Model Routing Architect',
    description:
      'اعتماد هندسي يثبت القدرة على تصميم وبناء وكلاء ذكاء اصطناعي هجينين، إدارة الذاكرة، وتوجيه النماذج في بيئات الإنتاج الحقيقية.',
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
    title: 'تحقق رقمي موثق',
    detail: 'معرّف تحقق فريد لكل شهادة يثبت المهارات الهندسية الفعلية أمام الشركات والعملاء.'
  },
  {
    title: 'تحديث مستمر للمعايير',
    detail: 'مناهج مصممة وفق أحدث تقنيات الإنتاج وليس المحتوى النظري التقليدي.'
  }
];

const Vault = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div
      className="min-h-screen bg-[#030712] text-slate-100 pt-28 pb-24 px-4 sm:px-8 relative overflow-hidden"
      dir="rtl"
    >
      {/* إضاءات خلفية هادئة */}
      <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[380px] bg-amber-500/5 blur-[150px] rounded-full" />
      <div className="pointer-events-none absolute top-64 right-10 w-[420px] h-[420px] bg-cyan-500/5 blur-[130px] rounded-full" />

      <div className="max-w-6xl mx-auto space-y-14 relative z-10">
        {/* 1. القسم الافتتاحي (Hero Section) */}
        <section className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#070D19] to-[#040812] border border-amber-500/25 p-8 sm:p-12 text-center space-y-6 shadow-2xl overflow-hidden">
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(245,158,11,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.14) 1px, transparent 1px)',
              backgroundSize: '36px 36px'
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-black bg-amber-500/10 border border-amber-500/35 text-amber-300 tracking-widest"
            >
              <Award size={14} /> XERIV // VAULT
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
              <Clock size={13} className="animate-pulse" /> قيد الهندسة والإعداد المكثف — قريباً
            </span>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              الشهادات المهنية الخارقة
              <span className="block text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-cyan-300 mt-2">
                اعتمادات هندسية تُبنى بالإتقان لا بالاستعجال
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              نعمل حالياً على هندسة منظومة اعتمادات مهنية استثنائية في{' '}
              <span className="text-amber-300 font-bold">XERIV Vault</span>. لأن كل شهادة هنا
              ستكون بمثابة برهان عملي على القدرة على بناء أنظمة حقيقية من الصفر للإنتاج، فإن
              إعداد معاييرها ومشاريعها التطبيقية يأخذ وقته الكامل ليخرج بأعلى جودة ممكنة.
            </p>
          </div>

          {/* شريط المعايير الثلاثة */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-right">
            {STANDARDS.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <ShieldCheck size={15} />
                  <span>{item.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. معاينة الشهادات قيد الإنجاز */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <Sparkles size={20} className="text-amber-400" />
                <span>مسارات الاعتماد قيد التطوير حالياً</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                نظرة أولية على الشهادات المهنية التي يجري العمل على استكمال بنيتها التطبيقية.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
              STATUS: IN_ENGINEERING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {UPCOMING_CERTIFICATIONS.map((cert) => {
              const IconComponent = cert.icon;
              return (
                <div
                  key={cert.code}
                  className="relative rounded-3xl bg-[#080E1C] border border-slate-800/90 p-6 flex flex-col justify-between space-y-6 overflow-hidden group hover:border-amber-500/40 transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center justify-center">
                        <IconComponent size={21} />
                      </div>
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-bold text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg"
                      >
                        {cert.code}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-lg font-black text-white leading-snug">{cert.title}</h3>
                      <p dir="ltr" className="text-[11px] font-mono text-cyan-400/80 text-right">
                        {cert.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{cert.description}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-bold flex items-center gap-1.5">
                        <Lock size={12} className="text-amber-400" />
                        <span>قيد الإنجاز والاختبار</span>
                      </span>
                      <span className="font-mono font-bold text-amber-300">{cert.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-amber-400 to-cyan-400 rounded-full"
                        style={{ width: `${cert.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. الإشعار عند الإطلاق + التحضير المسبق */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* بطاقة تنبيه الإطلاق */}
          <div className="lg:col-span-6 rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
                <Bell size={15} />
                <span>قائمة الأولوية عند الافتتاح</span>
              </div>
              <h3 className="text-xl font-black text-white">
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
              <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@domain.com"
                  className="flex-1 px-4 py-3 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm transition-all shrink-0"
                >
                  أعلمني عند الإطلاق
                </button>
              </form>
            )}
          </div>

          {/* بطاقة التحضير العملي الآن */}
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-l from-cyan-950/30 via-slate-900/80 to-[#060B16] border border-cyan-500/25 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-black text-cyan-400">ابدأ التحضير من الآن</span>
              <h3 className="text-xl font-black text-white">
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
                className="px-4 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all"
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