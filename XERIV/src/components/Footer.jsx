import React from 'react';
import { Link } from 'react-router-dom';
import {
  Hexagon,
  ArrowUpLeft,
  ArrowUp,
  Terminal,
  ShieldCheck,
  Mail,
  Globe,
  Cpu,
  Sparkles
} from 'lucide-react';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ecosystemLinks = [
    { name: 'Xeriv Systems (B2B)', path: '/systems', badge: 'Live' },
    { name: 'Xeriv Pulse (المرصد)', path: '/pulse', badge: 'Live' },
    { name: 'Xeriv Forge (الأكاديمية)', path: '/forge', badge: 'Live' },
    { name: 'Xeriv Decks (التطبيقي)', path: '/decks', badge: 'Live' },
    { name: 'Xeriv Vault (الخزنة)', path: '/vault', badge: 'Live' },
  ];

  const platformLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'مساحة العميل (Dashboard)', path: '/dashboard' },
    { name: 'بوابة الدخول والتسجيل', path: '/auth' },
    { name: 'استشارات الأنظمة المؤسسية', path: '/systems' },
  ];

  return (
    <footer
      dir="rtl"
      className="relative bg-[#030712] border-t border-slate-800/80 text-slate-400 overflow-hidden z-20"
    >
      {/* خط الإضاءة العلوي المتدرج */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      {/* توهج خلفي خافت */}
      <div className="absolute -bottom-32 right-1/4 w-[500px] h-[250px] bg-cyan-900/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10 relative z-10">
        {/* الشبكة الرئيسية للفوتر (12 عموداً) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-slate-800/70">
          {/* 1. الهوية ومؤشر حالة النظام (4 أعمدة) */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 group-hover:border-cyan-400 transition-colors">
                <Hexagon size={24} strokeWidth={1.75} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-white tracking-[0.22em] font-mono leading-none">
                  XERIV
                </span>
                <span className="text-[10px] font-mono text-cyan-400/80 tracking-widest mt-1">
                  ECOSYSTEM 1.0
                </span>
              </div>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              بنية تحتية هندسية تجمع بين برمجيات المؤسسات فائقة الأداء، مختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية لبناء جيل جديد من المهندسين ورواد الأعمال.
            </p>

            {/* شارة حالة الخوادم والأنظمة */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0b1120] border border-slate-800 text-xs">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="font-mono text-[11px] text-emerald-400 font-bold tracking-wider" dir="ltr">
                ALL SYSTEMS OPERATIONAL
              </span>
            </div>

            {/* روابط التواصل السريع */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="mailto:contact@xeriv.com"
                aria-label="البريد الإلكتروني"
                className="w-9 h-9 rounded-xl bg-[#0b1120] border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400 flex items-center justify-center transition-all"
              >
                <Mail size={16} />
              </a>
              <Link
                to="/systems"
                aria-label="الأنظمة"
                className="w-9 h-9 rounded-xl bg-[#0b1120] border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400 flex items-center justify-center transition-all"
              >
                <Terminal size={16} />
              </Link>
              <Link
                to="/pulse"
                aria-label="المرصد"
                className="w-9 h-9 rounded-xl bg-[#0b1120] border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400 flex items-center justify-center transition-all"
              >
                <Globe size={16} />
              </Link>
            </div>
          </div>

          {/* 2. أجنحة المنظومة (3 أعمدة) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-black text-white tracking-widest uppercase font-mono flex items-center gap-2">
              <Cpu size={14} className="text-cyan-400" />
              أجنحة المنظومة
            </h4>
            <ul className="space-y-3">
              {ecosystemLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="group inline-flex items-center justify-between w-full max-w-[230px] text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    <span className="group-hover:translate-x-[-3px] transition-transform">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {item.badge}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="inline-flex items-center justify-between w-full max-w-[230px] text-sm text-slate-600 cursor-not-allowed">
                <span>Xeriv Prime (الاعتماد)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-500 border border-slate-800">
                  Soon
                </span>
              </li>
            </ul>
          </div>

          {/* 3. الوصول السريع والمنصة (2 عمود) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black text-white tracking-widest uppercase font-mono">
              المنصة والحساب
            </h4>
            <ul className="space-y-3">
              {platformLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-sm text-slate-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
                  >
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. بطاقة الحلول المؤسسية والانطلاق (3 أعمدة) */}
          <div className="lg:col-span-3">
            <div className="bg-[#0b1120] border border-slate-800/90 rounded-2xl p-6 space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-cyan-400">
                  <Sparkles size={13} />
                  XERIV ENTERPRISE
                </span>
                <span className="text-[10px] font-mono text-slate-500" dir="ltr">
                  v1.0.0
                </span>
              </div>

              <h4 className="heading-xeriv text-base font-black text-white leading-snug">
                هل تخطط لبناء نظام مخصص لشركتك؟
              </h4>

              <p className="text-xs text-slate-400 leading-relaxed">
                استعرض ترسانة أنظمة ERP والأتمتة الجاهزة أو اطلب ترخيصاً مؤسسياً مخصصاً.
              </p>

              <div className="pt-1 flex flex-col gap-2.5">
                <Link
                  to="/systems"
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_20px_rgba(8,145,178,0.25)]"
                >
                  <span>استكشف أنظمة B2B</span>
                  <ArrowUpLeft size={15} />
                </Link>
                <Link
                  to="/auth"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <ShieldCheck size={14} className="text-emerald-400" />
                  <span>بوابة العملاء والمهندسين</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* الشريط السفلي للحقوق والصعود للأعلى */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 font-bold">
            <p>جميع الحقوق محفوظة © {new Date().getFullYear()} — منظومة XERIV الهندسية.</p>
            <span className="hidden sm:inline text-slate-700">|</span>
            <span className="font-mono text-[11px] text-slate-500" dir="ltr">
              ENGINEERED FOR PERFORMANCE
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b1120] hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-bold transition-all"
          >
            <span>العودة للأعلى</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;