import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Cpu,
  Layers,
  Activity,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowUpLeft,
  ChevronDown,
  Terminal,
  Zap,
  Server,
  Code2,
  Clock,
  CheckCircle2,
  Compass,
  Sparkles
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const fallbackPulseHighlights = [
  {
    _id: 'preview-1',
    category: 'AI Agents & Systems',
    articleTitle: 'هندسة وكلاء الذكاء الاصطناعي المستقلين في بيئات الإنتاج',
    articleExcerpt:
      'تحليل معماري لكيفية بناء أنظمة تفكر وتنفذ المهام البرمجية والتجارية بدقة واستقلالية.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-2',
    category: 'Enterprise Architecture',
    articleTitle: 'تصميم أنظمة ERP & POS فائقة السرعة بمعمارية Offline-First',
    articleExcerpt:
      'كيف تضمن استمرارية العمليات المالية والمخزنية حتى عند انقطاع الاتصال بالشبكة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-3',
    category: 'Quantitative FinTech',
    articleTitle: 'أتمتة الاستراتيجيات الخوارزمية وإدارة المخاطر في الأسواق',
    articleExcerpt:
      'نظرة عميقة على معالجة البيانات الزمنية وبناء محركات تنفيذ أوامر منخفضة التأخير.',
    createdAt: new Date().toISOString(),
    isFallback: true
  }
];

const ECOSYSTEM_WINGS = [
  {
    to: '/systems',
    code: 'Xeriv Systems',
    status: 'Live',
    title: 'أنظمة وحلول الأعمال (B2B)',
    desc: 'برمجيات مؤسسية مصممة لتسريع نمو الشركات وأتمتة العمليات المالية والتشغيلية بالكامل.',
    tags: ['ERP & POS', 'Algo Bots', 'Vision AI'],
    icon: Cpu,
    dark: {
      glowClass: 'bg-cyan-500/10 group-hover:bg-cyan-500/20',
      borderHover: 'hover:border-cyan-500/50 hover:shadow-[0_0_45px_rgba(6,182,212,0.14)]',
      iconBox: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
      btnHover: 'group-hover:bg-cyan-400 group-hover:text-slate-950 group-hover:border-cyan-300',
      codeText: 'text-cyan-400',
      tagStyle: 'text-cyan-300/85 bg-cyan-950/40 border-cyan-900/50'
    },
    light: {
      glowClass: 'bg-cyan-500/5 group-hover:bg-cyan-500/12',
      borderHover: 'hover:border-cyan-500/60 hover:shadow-[0_18px_40px_rgba(8,145,178,0.1)]',
      iconBox: 'bg-cyan-50 border-cyan-200 text-cyan-700',
      btnHover: 'group-hover:bg-cyan-700 group-hover:text-white group-hover:border-cyan-700',
      codeText: 'text-cyan-700',
      tagStyle: 'text-cyan-800 bg-cyan-50 border-cyan-200'
    }
  },
  {
    to: '/pulse',
    code: 'Xeriv Pulse',
    status: 'Live',
    title: 'المرصد والمقالات التقنية',
    desc: 'أبحاث معمّقة وتفكيك معماري لأحدث تقنيات الذكاء الاصطناعي وهندسة البرمجيات.',
    tags: ['Deep Dives', 'AI Research', 'Benchmarks'],
    icon: Activity,
    dark: {
      glowClass: 'bg-indigo-500/10 group-hover:bg-indigo-500/20',
      borderHover: 'hover:border-indigo-500/50 hover:shadow-[0_0_45px_rgba(99,102,241,0.14)]',
      iconBox: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
      btnHover: 'group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400',
      codeText: 'text-indigo-400',
      tagStyle: 'text-indigo-300/85 bg-indigo-950/40 border-indigo-900/50'
    },
    light: {
      glowClass: 'bg-indigo-500/5 group-hover:bg-indigo-500/12',
      borderHover: 'hover:border-indigo-500/60 hover:shadow-[0_18px_40px_rgba(79,70,229,0.1)]',
      iconBox: 'bg-indigo-50 border-indigo-200 text-indigo-700',
      btnHover: 'group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600',
      codeText: 'text-indigo-700',
      tagStyle: 'text-indigo-800 bg-indigo-50 border-indigo-200'
    }
  },
  {
    to: '/forge',
    code: 'Xeriv Forge',
    status: 'Live',
    title: 'مختبر بناء المنتجات (Forge)',
    desc: 'مسارات مكثفة بالأكواد الجاهزة ومصفوفات التنفيذ لبناء منصات SaaS قابلة للإطلاق والربح.',
    tags: ['SaaS Blueprints', 'Roadmaps', 'Production Code'],
    icon: BookOpen,
    dark: {
      glowClass: 'bg-amber-500/10 group-hover:bg-amber-500/20',
      borderHover: 'hover:border-amber-500/50 hover:shadow-[0_0_45px_rgba(245,158,11,0.14)]',
      iconBox: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      btnHover: 'group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300',
      codeText: 'text-amber-400',
      tagStyle: 'text-amber-300/85 bg-amber-950/40 border-amber-900/50'
    },
    light: {
      glowClass: 'bg-amber-500/5 group-hover:bg-amber-500/12',
      borderHover: 'hover:border-amber-500/60 hover:shadow-[0_18px_40px_rgba(217,119,6,0.1)]',
      iconBox: 'bg-amber-50 border-amber-200 text-amber-700',
      btnHover: 'group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600',
      codeText: 'text-amber-700',
      tagStyle: 'text-amber-900 bg-amber-50 border-amber-200'
    }
  },
  {
    to: '/decks',
    code: 'Xeriv Decks',
    status: 'Live',
    title: 'المسارات التطبيقية التفاعلية',
    desc: 'وحدات تدريب عملية مركّزة تنقلك من الصفر إلى التنفيذ الفعلي خطوة بخطوة.',
    tags: ['Modular Units', 'Zero-to-Hero', 'Interactive'],
    icon: Layers,
    dark: {
      glowClass: 'bg-purple-500/10 group-hover:bg-purple-500/20',
      borderHover: 'hover:border-purple-500/50 hover:shadow-[0_0_45px_rgba(168,85,247,0.14)]',
      iconBox: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
      btnHover: 'group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-400',
      codeText: 'text-purple-400',
      tagStyle: 'text-purple-300/85 bg-purple-950/40 border-purple-900/50'
    },
    light: {
      glowClass: 'bg-purple-500/5 group-hover:bg-purple-500/12',
      borderHover: 'hover:border-purple-500/60 hover:shadow-[0_18px_40px_rgba(147,51,234,0.1)]',
      iconBox: 'bg-purple-50 border-purple-200 text-purple-700',
      btnHover: 'group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600',
      codeText: 'text-purple-700',
      tagStyle: 'text-purple-800 bg-purple-50 border-purple-200'
    }
  },
  {
    to: '/vault',
    code: 'Xeriv Vault',
    status: 'Live',
    title: 'خزنة الاعتمادات المهنية',
    desc: 'شهادات هندسية موثقة ببصمة تشفيرية تُمنح بعد تسليم مشاريع إنتاجية حقيقية.',
    tags: ['Verified Credentials', 'SHA-256 Proof'],
    icon: Award,
    dark: {
      glowClass: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
      borderHover: 'hover:border-emerald-500/50 hover:shadow-[0_0_45px_rgba(16,185,129,0.14)]',
      iconBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      btnHover: 'group-hover:bg-emerald-400 group-hover:text-slate-950 group-hover:border-emerald-300',
      codeText: 'text-emerald-400',
      tagStyle: 'text-emerald-300/85 bg-emerald-950/40 border-emerald-900/50'
    },
    light: {
      glowClass: 'bg-emerald-500/5 group-hover:bg-emerald-500/12',
      borderHover: 'hover:border-emerald-500/60 hover:shadow-[0_18px_40px_rgba(5,150,105,0.1)]',
      iconBox: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      btnHover: 'group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600',
      codeText: 'text-emerald-700',
      tagStyle: 'text-emerald-800 bg-emerald-50 border-emerald-200'
    }
  }
];

const LandingPage = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingPulse, setLoadingPulse] = useState(true);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setLatestArticles(res.data.data.slice(0, 3));
        } else {
          setLatestArticles(fallbackPulseHighlights);
        }
      })
      .catch(() => {
        if (isMounted) setLatestArticles(fallbackPulseHighlights);
      })
      .finally(() => {
        if (isMounted) setLoadingPulse(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div
      className={`flex flex-col min-h-screen transition-colors duration-300 ${
        isLight
          ? 'bg-[#F8FAFC] text-slate-700 selection:bg-cyan-500/20 selection:text-cyan-950'
          : 'bg-[#030712] text-slate-300 selection:bg-cyan-500/30 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      {/* ========================================= */}
      {/* 1. الواجهة الرئيسية (Clean Sora-Style Hero) */}
      {/* ========================================= */}
      <section
        className={`relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10 bg-[#030712] ${
          isLight ? 'border-b border-slate-200/80' : ''
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="landing_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/70 to-transparent pointer-events-none" />
          </>
        )}

        {/* المحتوى المركزي المختصر */}
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto my-auto flex flex-col items-center animate-fade-in-up py-10">
          <div
            className={`w-full rounded-[2rem] px-6 py-8 sm:px-10 sm:py-10 backdrop-blur-2xl transition-all ${
              isLight
                ? 'bg-white/95 border border-white ring-1 ring-inset ring-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]'
                : 'bg-[#030712]/55 border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
            }`}
            style={{
              backgroundColor: isLight
                ? 'rgba(255, 255, 255, 0.92)'
                : 'rgba(3, 7, 18, 0.55)',
              borderColor: isLight
                ? 'rgba(255, 255, 255, 0.98)'
                : 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase mb-6 ${
                isLight
                  ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                  : 'bg-[#030712]/75 border-cyan-400/40 text-cyan-300'
              }`}
              style={{
                backgroundColor: isLight ? '#ECFEFF' : 'rgba(3, 7, 18, 0.78)',
                borderColor: isLight ? '#A5F3FC' : 'rgba(34, 211, 238, 0.4)',
                color: isLight ? '#155E75' : '#67E8F9'
              }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full animate-ping ${
                  isLight ? 'bg-cyan-600' : 'bg-cyan-400'
                }`}
              />
              <span>XERIV // SOFTWARE &amp; AI INFRASTRUCTURE</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] mb-5 ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
              style={{ color: isLight ? '#020617' : '#FFFFFF' }}
            >
              نصنع برمجيات المؤسسات الذكية
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-cyan-800 to-teal-700'
                    : 'from-white via-cyan-200 to-cyan-400'
                }`}
              >
                ونبني البنية التحتية للجيل القادم
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-[1.8] mb-8 ${
                isLight
                  ? 'text-slate-700 font-medium'
                  : 'text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
              style={{ color: isLight ? '#334155' : '#E2E8F0' }}
            >
              منظومة هندسية تجمع أنظمة الأعمال فائقة السرعة، مختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية في منصة واحدة
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' })
                }
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.4)]'
                }`}
                style={{
                  backgroundColor: isLight ? '#020617' : '#22D3EE',
                  color: isLight ? '#FFFFFF' : '#020617'
                }}
              >
                <span>اكتشف المنظومة</span>
                <ChevronDown size={17} />
              </button>

              <Link
                to="/systems"
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 hover:border-cyan-600 shadow-sm'
                    : 'bg-[#030712]/80 hover:bg-[#070D19] text-white border border-white/25 hover:border-cyan-400/60 backdrop-blur-xl'
                }`}
                style={{
                  backgroundColor: isLight ? '#FFFFFF' : 'rgba(3, 7, 18, 0.8)',
                  borderColor: isLight ? '#CBD5E1' : 'rgba(255, 255, 255, 0.25)',
                  color: isLight ? '#0F172A' : '#FFFFFF'
                }}
              >
                <span>أنظمة الأعمال</span>
                <ArrowUpLeft size={17} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
              </Link>
            </div>
          </div>
        </div>

        {/* شريط القياس المختصر (Telemetry Strip) */}
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 mt-4">
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-4 backdrop-blur-2xl border rounded-3xl p-4 sm:p-5 ${
              isLight
                ? 'bg-white/95 border-white ring-1 ring-inset ring-white shadow-[0_18px_50px_rgba(15,23,42,0.16)]'
                : 'bg-[#030712]/75 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)]'
            }`}
            style={{
              backgroundColor: isLight
                ? 'rgba(255, 255, 255, 0.94)'
                : 'rgba(3, 7, 18, 0.78)',
              borderColor: isLight
                ? 'rgba(255, 255, 255, 0.98)'
                : 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-cyan-700' : 'text-cyan-300'
                }`}
                style={{ color: isLight ? '#0E7490' : '#67E8F9' }}
              >
                LATENCY
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                &lt; 0.1s
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                استجابة فورية
              </p>
            </div>

            <div className={`md:border-l md:pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-indigo-700' : 'text-indigo-300'
                }`}
                style={{ color: isLight ? '#4338CA' : '#A5B4FC' }}
              >
                ECOSYSTEM
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                06
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                أجنحة مترابطة
              </p>
            </div>

            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-emerald-700' : 'text-emerald-300'
                }`}
                style={{ color: isLight ? '#047857' : '#6EE7B7' }}
              >
                UPTIME
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                99.9%
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                عمل بلا إنترنت
              </p>
            </div>

            <div>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
                style={{ color: isLight ? '#B45309' : '#FCD34D' }}
              >
                AI CORE
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                24/7
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                تحديث مستمر
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid)     */}
      {/* ========================================= */}
      <section
        id="ecosystem"
        className={`relative py-24 px-6 z-20 transition-colors ${
          isLight ? 'bg-[#F8FAFC]' : 'bg-[#030712] border-t border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div
            className={`flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-8 ${
              isLight ? 'border-slate-200' : 'border-slate-800/70'
            }`}
          >
            <div className="space-y-2.5">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                01 // THE INFRASTRUCTURE
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                أجنحة منظومة XERIV
              </h2>
            </div>
            <p className={`text-sm max-w-md leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              كل جناح مصمم ليخدم مرحلة محددة: من برمجيات الشركات، إلى البحث التقني، والتطبيق العملي السريع.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ECOSYSTEM_WINGS.map((wing) => {
              const Icon = wing.icon;
              const palette = isLight ? wing.light : wing.dark;
              return (
                <Link
                  key={wing.to}
                  to={wing.to}
                  className={`group relative border ${palette.borderHover} rounded-3xl p-8 overflow-hidden transition-all duration-300 flex flex-col justify-between min-h-[320px] ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)]'
                      : 'bg-[#080E1C] border-white/[0.07]'
                  }`}
                >
                  <div
                    className={`absolute -top-12 -left-12 w-56 h-56 rounded-full blur-[80px] pointer-events-none transition-all ${palette.glowClass}`}
                  />

                  <div className="relative z-10 flex justify-between items-start">
                    <div
                      className={`w-13 h-13 p-3.5 rounded-2xl border flex items-center justify-center ${palette.iconBox}`}
                    >
                      <Icon size={25} strokeWidth={1.6} />
                    </div>
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border transition-all ${palette.btnHover} ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-500'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpLeft size={19} />
                    </div>
                  </div>

                  <div className="relative z-10 space-y-3 mt-7">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold tracking-widest uppercase font-mono ${palette.codeText}`}
                      >
                        {wing.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                          isLight
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {wing.status}
                      </span>
                    </div>
                    <h3
                      className={`heading-xeriv text-lg font-bold ${
                        isLight ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {wing.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {wing.desc}
                    </p>
                    <div
                      className={`flex flex-wrap gap-1.5 pt-3 border-t ${
                        isLight ? 'border-slate-100' : 'border-slate-800/70'
                      }`}
                    >
                      {wing.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${palette.tagStyle}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}

            {/* 6. Prime (قريباً) */}
            <div
              className={`relative border rounded-3xl p-8 flex flex-col justify-between min-h-[320px] ${
                isLight
                  ? 'bg-slate-100/80 border-slate-200'
                  : 'bg-[#050914] border-slate-800/60 opacity-80'
              }`}
            >
              <div className="relative z-10 flex justify-between items-start">
                <div
                  className={`p-3.5 rounded-2xl border flex items-center justify-center ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-500'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <ShieldCheck size={25} strokeWidth={1.6} />
                </div>
                <span
                  className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase border ${
                    isLight
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  Q2 Release
                </span>
              </div>

              <div className="relative z-10 space-y-3 mt-7">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold tracking-widest uppercase font-mono ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    Xeriv Prime
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      isLight ? 'bg-slate-200 text-slate-600' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Coming Soon
                  </span>
                </div>
                <h3
                  className={`heading-xeriv text-lg font-bold ${
                    isLight ? 'text-slate-800' : 'text-slate-200'
                  }`}
                >
                  مركز الاعتماد والتقييم
                </h3>
                <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-500'}`}>
                  اختبارات تحديد المستوى الهندسي وشارات رقمية موثقة تثبت كفاءتك التقنية للشركات.
                </p>
                <div
                  className={`flex flex-wrap gap-1.5 pt-3 border-t ${
                    isLight ? 'border-slate-200' : 'border-slate-800/50'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-md ${
                      isLight ? 'bg-white text-slate-600 border border-slate-200' : 'text-slate-500 bg-slate-900'
                    }`}
                  >
                    Verified Badges
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-md ${
                      isLight ? 'bg-white text-slate-600 border border-slate-200' : 'text-slate-500 bg-slate-900'
                    }`}
                  >
                    Skill Audits
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. الفلسفة الهندسية والمعمارية (Architecture) */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t overflow-hidden transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div
          className={`absolute top-1/2 left-0 -translate-y-1/2 w-[450px] h-[450px] rounded-full blur-[140px] pointer-events-none ${
            isLight ? 'bg-cyan-500/10' : 'bg-blue-600/10'
          }`}
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-2.5">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                02 // ENGINEERING STANDARDS
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                معايير هندسية مصممة للاستمرارية والأداء
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                نعتمد بنية معيارية صارمة تضمن سرعة التنفيذ، حماية البيانات، وقابلية التوسع دون تعقيد.
              </p>
            </div>

            <div className="space-y-4">
              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                      : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                  }`}
                >
                  <Server size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    معمارية Offline-First عالية التحمّل
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    عمل محلي فوري مع مزامنة لحظية مشفرة تضمن عدم توقف العمليات المالية والتشغيلية.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                  }`}
                >
                  <Sparkles size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    ذكاء اصطناعي مدمج في النواة
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    محركات تحليل وأتمتة ذكية تختصر المهام المعقدة وتدعم اتخاذ القرار بدقة.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}
                >
                  <Code2 size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    من المخطط الهندسي إلى الإنتاج الفعلي
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مسارات تطبيقية مرتبطة ببنية مشاريع حقيقية قابلة للنشر والتسويق كمنتجات مستقلة.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              data-theme="dark"
              className={`bg-[#070B16] border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden ${
                isLight
                  ? 'shadow-[0_25px_60px_rgba(15,23,42,0.16)]'
                  : 'shadow-[0_25px_70px_rgba(0,0,0,0.75)]'
              }`}
              style={{ backgroundColor: '#070B16', borderColor: '#1E293B' }}
            >
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span
                  className="text-xs font-mono text-slate-400"
                  dir="ltr"
                  style={{ color: '#94A3B8' }}
                >
                  xeriv-core // system-topology.json
                </span>
              </div>

              <div className="space-y-4 font-mono text-xs" dir="ltr">
                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-cyan-400" style={{ color: '#22D3EE' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Terminal size={14} /> LAYER 01: ENTERPRISE KERNEL
                    </span>
                    <span
                      className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}
                    >
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    Modular Monolith • RBAC Security • Ledger Integrity • Real-Time Telemetry
                  </p>
                </div>

                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-indigo-400" style={{ color: '#818CF8' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Zap size={14} /> LAYER 02: INTELLIGENCE &amp; PULSE
                    </span>
                    <span
                      className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}
                    >
                      SYNCED
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    AI Content Enrichment • Cloudinary CDN • SSE Hot-Swap Media
                  </p>
                </div>

                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-amber-400" style={{ color: '#FBBF24' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Compass size={14} /> LAYER 03: BUILDER ACCELERATOR
                    </span>
                    <span
                      className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)', color: '#22D3EE' }}
                    >
                      READY
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    Forge Crash Courses • Interactive Decks • Vault Architectural Kits
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5" style={{ color: '#94A3B8' }}>
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  جميع الوحدات متوافقة ومؤمّنة بالكامل
                </span>
                <Link
                  to="/auth"
                  className="text-cyan-400 hover:text-cyan-300 font-bold"
                  style={{ color: '#22D3EE' }}
                >
                  افتح حسابك ←
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. أحدث نبضات المرصد (Live Pulse Feed)    */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-indigo-700' : 'text-indigo-400'
                }`}
              >
                03 // XERIV PULSE RADAR
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                أحدث التحليلات من مرصد Pulse
              </h2>
            </div>
            <Link
              to="/pulse"
              className={`inline-flex items-center gap-2 text-sm font-bold border px-5 py-2.5 rounded-xl w-fit transition-all ${
                isLight
                  ? 'text-indigo-700 hover:text-white bg-indigo-50 hover:bg-indigo-600 border-indigo-200'
                  : 'text-indigo-300 hover:text-white bg-indigo-500/10 border-indigo-500/25'
              }`}
            >
              تصفح جميع المقالات <ArrowUpLeft size={16} />
            </Link>
          </div>

          {loadingPulse ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className={`h-64 rounded-3xl border animate-pulse p-6 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestArticles.map((art) => (
                <Link
                  key={art._id}
                  to={art.isFallback ? '/pulse' : `/article/${art._id}`}
                  className={`group border rounded-3xl p-7 flex flex-col justify-between transition-all ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.07] hover:border-indigo-500/50 hover:shadow-[0_0_35px_rgba(99,102,241,0.14)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`px-3 py-1 rounded-full border font-bold ${
                          isLight
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                        }`}
                      >
                        {art.category || 'تقنية وهندسة'}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                        <Clock size={12} />
                        {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    <h3
                      className={`heading-xeriv text-lg font-bold transition-colors line-clamp-2 leading-snug ${
                        isLight
                          ? 'text-slate-950 group-hover:text-indigo-700'
                          : 'text-white group-hover:text-indigo-300'
                      }`}
                    >
                      {art.articleTitle}
                    </h3>

                    <p className={`text-xs leading-relaxed line-clamp-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {art.articleExcerpt}
                    </p>
                  </div>

                  <div
                    className={`pt-5 mt-6 border-t flex items-center justify-between text-xs font-bold ${
                      isLight
                        ? 'border-slate-100 text-indigo-700'
                        : 'border-slate-800/70 text-indigo-400'
                    }`}
                  >
                    <span>اقرأ التحليل الكامل</span>
                    <ArrowUpLeft
                      size={16}
                      className="group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. مسار التطور داخل المنظومة (Roadmap)     */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span
              className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              04 // EXECUTION PIPELINE
            </span>
            <h2
              className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              كيف تستفيد من منظومة XERIV؟
            </h2>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              مسار متكامل ينقلك من متابعة أحدث التقنيات إلى امتلاك أنظمة برمجية تدرّ قيمة حقيقية.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                01
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                }`}
              >
                <Activity size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                ارصد الفرص والتقنيات
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                ابدأ يومك في <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Xeriv Pulse</strong> لاكتشاف التحولات الهندسية والأدوات الصاعدة.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                02
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}
              >
                <BookOpen size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                ابنِ مهاراتك ومشاريعك
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                ادخل إلى <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Forge</strong> و{' '}
                <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Decks</strong> ووثّق مسارك في{' '}
                <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Vault</strong>.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                03
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                }`}
              >
                <Cpu size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                أتمت أعمالك بأنظمة B2B
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                اعتمد على حلول <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Xeriv Systems</strong> لإدارة شركتك وتداولاتك الخوارزمية بكفاءة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. دعوة الانضمام النهائية (Final CTA)      */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div
          className={`max-w-6xl mx-auto border rounded-3xl p-10 md:p-14 relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-white via-cyan-50/70 to-indigo-50/70 border-cyan-200 shadow-[0_20px_60px_rgba(8,145,178,0.1)]'
              : 'bg-gradient-to-br from-[#080E1C] via-[#0D172A] to-[#071122] border-cyan-500/30 shadow-[0_0_70px_rgba(6,182,212,0.14)]'
          }`}
        >
          <div
            className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
              isLight ? 'via-cyan-600' : 'via-cyan-400'
            } to-transparent`}
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center lg:text-right max-w-xl">
              <span
                className={`inline-block text-xs font-bold tracking-widest uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                JOIN XERIV
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                جاهز للانتقال إلى المستوى الهندسي التالي؟
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                أنشئ حسابك الآن لتتبع تقدمك، حفظ الموارد الهندسية، وإدارة تراخيص أنظمتك من مكان واحد.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 shrink-0 w-full lg:w-auto justify-center">
              <Link
                to="/auth"
                className={`w-full sm:w-auto font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.35)]'
                }`}
              >
                ابدأ مجاناً الآن <ArrowUpLeft size={17} />
              </Link>
              <Link
                to="/forge"
                className={`w-full sm:w-auto border font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-sm'
                    : 'bg-slate-950 hover:bg-slate-900 text-slate-200 border-slate-700'
                }`}
              >
                استكشف المختبر
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;