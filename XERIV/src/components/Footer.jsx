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
import { useTheme } from '../contexts/ThemeContext';

const Footer = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ecosystemLinks = [
    { name: 'Xeriv Systems (B2B)', path: '/systems', badge: 'Live' },
    { name: 'Xeriv Pulse (المرصد)', path: '/pulse', badge: 'Live' },
    { name: 'Xeriv Forge (الأكاديمية)', path: '/forge', badge: 'Live' },
    { name: 'Xeriv Decks (التطبيقي)', path: '/decks', badge: 'Live' },
    { name: 'Xeriv Vault (الخزنة)', path: '/vault', badge: 'Live' }
  ];

  const platformLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'مساحة العميل (Dashboard)', path: '/dashboard' },
    { name: 'بوابة الدخول والتسجيل', path: '/auth' },
    { name: 'استشارات الأنظمة المؤسسية', path: '/systems' }
  ];

  return (
    <footer
      dir="rtl"
      className={`relative border-t overflow-hidden z-20 transition-colors duration-300 ${
        isLight
          ? 'bg-white border-slate-200 text-slate-600'
          : 'bg-[#030712] border-slate-800/80 text-slate-400'
      }`}
    >
      <div
        className={`absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent ${
          isLight ? 'via-cyan-600/40' : 'via-cyan-500/50'
        } to-transparent`}
      />

      <div
        className={`absolute -bottom-32 right-1/4 w-[500px] h-[250px] rounded-full blur-[130px] pointer-events-none ${
          isLight ? 'bg-cyan-500/10' : 'bg-cyan-900/10'
        }`}
      />

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10 relative z-10">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b ${
            isLight ? 'border-slate-200' : 'border-slate-800/70'
          }`}
        >
          {/* 1. الهوية ومؤشر حالة النظام */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div
                className={`p-2 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700 group-hover:border-cyan-400'
                    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 group-hover:border-cyan-400'
                }`}
              >
                <Hexagon size={24} strokeWidth={1.75} />
              </div>
              <div className="flex flex-col">
                <span
                  className={`text-xl font-black tracking-[0.22em] font-mono leading-none ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  XERIV
                </span>
                <span
                  className={`text-[10px] font-mono tracking-widest mt-1 ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400/80'
                  }`}
                >
                  ECOSYSTEM 1.0
                </span>
              </div>
            </Link>

            <p
              className={`text-sm leading-relaxed max-w-sm ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              بنية تحتية هندسية تجمع بين برمجيات المؤسسات فائقة الأداء، مختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية لبناء جيل جديد من المهندسين ورواد الأعمال.
            </p>

            <div
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-[#0b1120] border-slate-800'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span
                className={`font-mono text-[11px] font-bold tracking-wider ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
                dir="ltr"
              >
                ALL SYSTEMS OPERATIONAL
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="mailto:contact@xeriv.com"
                aria-label="البريد الإلكتروني"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Mail size={16} />
              </a>
              <Link
                to="/systems"
                aria-label="الأنظمة"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Terminal size={16} />
              </Link>
              <Link
                to="/pulse"
                aria-label="المرصد"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Globe size={16} />
              </Link>
            </div>
          </div>

          {/* 2. أجنحة المنظومة */}
          <div className="lg:col-span-3 space-y-4">
            <h4
              className={`text-xs font-black tracking-widest uppercase font-mono flex items-center gap-2 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              <Cpu size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
              أجنحة المنظومة
            </h4>
            <ul className="space-y-3">
              {ecosystemLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`group inline-flex items-center justify-between w-full max-w-[230px] text-sm transition-colors ${
                      isLight
                        ? 'text-slate-600 hover:text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="group-hover:translate-x-[-3px] transition-transform">
                      {item.name}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isLight
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </Link>
                </li>
              ))}
              <li
                className={`inline-flex items-center justify-between w-full max-w-[230px] text-sm cursor-not-allowed ${
                  isLight ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                <span>Xeriv Prime (الاعتماد)</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    isLight
                      ? 'bg-slate-100 text-slate-500 border-slate-200'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  Soon
                </span>
              </li>
            </ul>
          </div>

          {/* 3. الوصول السريع */}
          <div className="lg:col-span-2 space-y-4">
            <h4
              className={`text-xs font-black tracking-widest uppercase font-mono ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              المنصة والحساب
            </h4>
            <ul className="space-y-3">
              {platformLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={`text-sm transition-colors inline-flex items-center gap-1 ${
                      isLight
                        ? 'text-slate-600 hover:text-cyan-700'
                        : 'text-slate-400 hover:text-cyan-400'
                    }`}
                  >
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. بطاقة الحلول المؤسسية */}
          <div className="lg:col-span-3">
            <div
              className={`border rounded-2xl p-6 space-y-4 relative overflow-hidden ${
                isLight
                  ? 'bg-slate-50 border-slate-200/90 shadow-xs'
                  : 'bg-[#0b1120] border-slate-800/90'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  <Sparkles size={13} />
                  XERIV ENTERPRISE
                </span>
                <span className="text-[10px] font-mono text-slate-500" dir="ltr">
                  v1.0.0
                </span>
              </div>

              <h4
                className={`heading-xeriv text-base font-black leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                هل تخطط لبناء نظام مخصص لشركتك؟
              </h4>

              <p
                className={`text-xs leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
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
                  className={`w-full py-2.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                    isLight
                      ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                  }`}
                >
                  <ShieldCheck
                    size={14}
                    className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                  />
                  <span>بوابة العملاء والمهندسين</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 font-bold">
            <p>جميع الحقوق محفوظة © {new Date().getFullYear()} — منظومة XERIV الهندسية.</p>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="font-mono text-[11px] text-slate-500" dir="ltr">
              ENGINEERED FOR PERFORMANCE
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 hover:border-cyan-400 text-slate-700 hover:text-cyan-700'
                : 'bg-[#0b1120] hover:bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400'
            }`}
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