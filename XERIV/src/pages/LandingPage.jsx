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

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const fallbackPulseHighlights = [
  {
    _id: 'preview-1',
    category: 'AI Agents & Systems',
    articleTitle: 'هندسة وكلاء الذكاء الاصطناعي المستقلين (Autonomous Agents) في بيئات الإنتاج',
    articleExcerpt: 'تحليل معماري لكيفية بناء أنظمة تفكر وتنفذ المهام البرمجية والتجارية بدقة عالية واستقلالية تامة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-2',
    category: 'Enterprise Architecture',
    articleTitle: 'تصميم أنظمة ERP & POS فائقة السرعة بمعمارية Offline-First',
    articleExcerpt: 'كيف تضمن استمرارية العمليات المالية والمخزنية بأجزاء من الثانية حتى عند انقطاع الاتصال بالشبكة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-3',
    category: 'Quantitative FinTech',
    articleTitle: 'أتمتة الاستراتيجيات الخوارزمية وإدارة المخاطر في الأسواق عالية التذبذب',
    articleExcerpt: 'نظرة عميقة على معالجة البيانات الزمنية وبناء محركات تنفيذ أوامر منخفضة التأخير.',
    createdAt: new Date().toISOString(),
    isFallback: true
  }
];

const LandingPage = () => {
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingPulse, setLoadingPulse] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setLatestArticles(res.data.data.slice(0, 3));
        } else {
          setLatestArticles(fallbackPulseHighlights);
        }
      })
      .catch(() => {
        setLatestArticles(fallbackPulseHighlights);
      })
      .finally(() => setLoadingPulse(false));
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#030712] text-slate-300">
      {/* ========================================= */}
      {/* 1. الحاوية السينمائية (The Cinematic Hero) */}
      {/* ========================================= */}
      <section className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10">
        {/* فيديو الخلفية التكنولوجي */}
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

        {/* طبقات التدرج اللوني */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/55 to-[#030712] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent pointer-events-none"></div>

        {/* المحتوى المركزي */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto my-auto flex flex-col items-center animate-fade-in-up py-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-md shadow-[0_0_25px_rgba(34,211,238,0.12)]">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
            Xeriv Ecosystem 1.0 — Sovereign Engineering
          </div>

          <h1 className="heading-xeriv text-4xl sm:text-6xl md:text-7xl font-black text-white leading-[1.18] mb-6 tracking-tight">
            نهندس أنظمة الأعمال، <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
              ونبني عقول المستقبل.
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            لسنا مجرد وكالة برمجيات؛ نحن بنية تحتية متكاملة تجمع بين أنظمة المؤسسات فائقة الأداء (B2B)، ومختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية للمهندسين.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() =>
                document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:scale-[1.02]"
            >
              استكشف الأجنحة الستة <ChevronDown size={18} />
            </button>

            <Link
              to="/systems"
              className="bg-[#0b1120]/90 hover:bg-slate-900 text-slate-200 border border-slate-700/80 hover:border-cyan-500/40 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all backdrop-blur-md"
            >
              حلول الشركات (B2B) <ArrowUpLeft size={18} className="text-cyan-400" />
            </Link>
          </div>
        </div>

        {/* شريط المؤشرات والقياس الحي (Telemetry Strip) */}
        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#0b1120]/80 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <div className="border-l border-slate-800/80 pl-4">
              <p className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">Execution Latency</p>
              <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">&lt; 0.1s</p>
              <p className="text-xs text-slate-400 mt-0.5">استجابة الأنظمة المحلية والسحابية</p>
            </div>

            <div className="md:border-l border-slate-800/80 md:pl-4">
              <p className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider">Ecosystem Wings</p>
              <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">06</p>
              <p className="text-xs text-slate-400 mt-0.5">أجنحة هندسية ومعرفية مترابطة</p>
            </div>

            <div className="border-l border-slate-800/80 pl-4">
              <p className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">Architecture</p>
              <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">99.9%</p>
              <p className="text-xs text-slate-400 mt-0.5">جاهزية للعمل بلا إنترنت (Offline-First)</p>
            </div>

            <div>
              <p className="text-[11px] font-mono text-amber-400 uppercase tracking-wider">AI Enrichment</p>
              <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">24/7</p>
              <p className="text-xs text-slate-400 mt-0.5">رصد تقني وتحديث مستمر للمناهج</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid) */}
      {/* ========================================= */}
      <section
        id="ecosystem"
        className="relative bg-[#030712] py-24 px-6 z-20 border-t border-slate-800/60"
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800/70 pb-8">
            <div className="space-y-3">
              <span className="text-xs font-black text-cyan-500 tracking-[0.2em] uppercase font-mono">
                01 // THE INFRASTRUCTURE
              </span>
              <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white">
                البنية التحتية لمنظومة XERIV
              </h2>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              كل جناح مصمم ليخدم مرحلة محددة: من بناء البرمجيات التجارية، إلى البحث التقني، والتطبيق العملي السريع.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Systems */}
            <Link
              to="/systems"
              className="group relative bg-[#0b1120] border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(8,145,178,0.15)] flex flex-col justify-between min-h-[340px]"
            >
              <div className="absolute top-0 right-0 w-56 h-56 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>

              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Cpu size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-900 group-hover:border-cyan-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-cyan-400 tracking-widest uppercase font-mono">
                    Xeriv Systems
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-white">
                  أنظمة وحلول الأعمال (B2B)
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  ترسانة برمجيات مؤسسية مصممة لتسريع نمو الشركات وأتمتة العمليات المالية والتشغيلية بالكامل.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                  <span className="text-[10px] font-mono text-cyan-300/80 bg-cyan-950/40 px-2.5 py-1 rounded-md border border-cyan-900/50">ERP & POS</span>
                  <span className="text-[10px] font-mono text-cyan-300/80 bg-cyan-950/40 px-2.5 py-1 rounded-md border border-cyan-900/50">Algo Bots</span>
                  <span className="text-[10px] font-mono text-cyan-300/80 bg-cyan-950/40 px-2.5 py-1 rounded-md border border-cyan-900/50">Vision AI</span>
                </div>
              </div>
            </Link>

            {/* 2. Pulse */}
            <Link
              to="/pulse"
              className="group relative bg-[#0b1120] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.15)] flex flex-col justify-between min-h-[340px]"
            >
              <div className="absolute top-0 left-0 w-56 h-56 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>

              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Activity size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-indigo-400 tracking-widest uppercase font-mono">
                    Xeriv Pulse
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-white">
                  المرصد والمقالات التقنية
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  نبض وادي السيليكون في شاشتك. أبحاث معمّقة، تفكيك معماري للأنظمة الحديثة، وأدوات الذكاء الاصطناعي.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                  <span className="text-[10px] font-mono text-indigo-300/80 bg-indigo-950/40 px-2.5 py-1 rounded-md border border-indigo-900/50">Deep Dives</span>
                  <span className="text-[10px] font-mono text-indigo-300/80 bg-indigo-950/40 px-2.5 py-1 rounded-md border border-indigo-900/50">AI Research</span>
                  <span className="text-[10px] font-mono text-indigo-300/80 bg-indigo-950/40 px-2.5 py-1 rounded-md border border-indigo-900/50">Benchmarks</span>
                </div>
              </div>
            </Link>

            {/* 3. Forge */}
            <Link
              to="/forge"
              className="group relative bg-[#0b1120] border border-slate-800 hover:border-amber-500/50 rounded-3xl p-8 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(245,158,11,0.15)] flex flex-col justify-between min-h-[340px]"
            >
              <div className="absolute top-0 right-0 w-56 h-56 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-amber-500/20 transition-all"></div>

              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <BookOpen size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-amber-400 tracking-widest uppercase font-mono">
                    Xeriv Forge
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-white">
                  أكاديمية المهندسين (Crash Courses)
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  مصنع العقول. كراش كورسات هندسية وتجارية بالأكواد الجاهزة ومصفوفات التنفيذ لبناء أنظمة SaaS متكاملة.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                  <span className="text-[10px] font-mono text-amber-300/80 bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-900/50">SaaS Blueprints</span>
                  <span className="text-[10px] font-mono text-amber-300/80 bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-900/50">Roadmaps</span>
                  <span className="text-[10px] font-mono text-amber-300/80 bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-900/50">Production Code</span>
                </div>
              </div>
            </Link>

            {/* 4. Decks */}
            <Link
              to="/decks"
              className="group relative bg-[#0b1120] border border-slate-800 hover:border-purple-500/50 rounded-3xl p-8 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(168,85,247,0.15)] flex flex-col justify-between min-h-[340px]"
            >
              <div className="absolute top-0 left-0 w-56 h-56 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-purple-500/20 transition-all"></div>

              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Layers size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-purple-400 tracking-widest uppercase font-mono">
                    Xeriv Decks
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-white">
                  الكورسات التطبيقية التفاعلية
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  مسارات تطبيقية مقسّمة إلى وحدات عملية مركّزة، مدعومة بشروحات ذكية وأمثلة قابلة للتنفيذ الفوري.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                  <span className="text-[10px] font-mono text-purple-300/80 bg-purple-950/40 px-2.5 py-1 rounded-md border border-purple-900/50">Modular Units</span>
                  <span className="text-[10px] font-mono text-purple-300/80 bg-purple-950/40 px-2.5 py-1 rounded-md border border-purple-900/50">Interactive</span>
                </div>
              </div>
            </Link>

            {/* 5. Vault */}
            <Link
              to="/vault"
              className="group relative bg-[#0b1120] border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-8 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(16,185,129,0.15)] flex flex-col justify-between min-h-[340px]"
            >
              <div className="absolute top-0 right-0 w-56 h-56 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-emerald-500/20 transition-all"></div>

              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Award size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-emerald-500 group-hover:text-slate-950 group-hover:border-emerald-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-emerald-400 tracking-widest uppercase font-mono">
                    Xeriv Vault
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-white">
                  خزنة الموارد والقوالب الهندسية
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  مكتبة منتقاة من المخططات المعمارية، القوالب الجاهزة، والأدوات الإنتاجية المصممة لتسريع بناء مشاريعك.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                  <span className="text-[10px] font-mono text-emerald-300/80 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-900/50">Templates</span>
                  <span className="text-[10px] font-mono text-emerald-300/80 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-900/50">Prompts & Kits</span>
                </div>
              </div>
            </Link>

            {/* 6. Prime (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/60 rounded-3xl p-8 flex flex-col justify-between min-h-[340px] opacity-75">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-400">
                  <ShieldCheck size={28} strokeWidth={1.5} />
                </div>
                <span className="bg-amber-500/10 text-amber-400 text-[10px] font-black px-3 py-1 rounded-full uppercase border border-amber-500/20">
                  Q2 Release
                </span>
              </div>

              <div className="relative z-10 space-y-3 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-400 tracking-widest uppercase font-mono">
                    Xeriv Prime
                  </span>
                  <span className="bg-slate-800 text-slate-400 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                    Coming Soon
                  </span>
                </div>
                <h3 className="heading-xeriv text-xl font-black text-slate-200">
                  مركز الاعتماد والتقييم
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  امتحانات تحديد المستوى الهندسي، وشارات رقمية موثقة تثبت كفاءتك التقنية للشركات العالمية.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/50">
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2.5 py-1 rounded-md">Verified Badges</span>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2.5 py-1 rounded-md">Skill Audits</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. الفلسفة الهندسية والمعمارية (Architecture) */}
      {/* ========================================= */}
      <section className="relative py-24 px-6 bg-[#050a16] border-t border-slate-800/60 overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* العمود الأيمن: الركائز الهندسية */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <span className="text-xs font-black text-cyan-400 tracking-[0.2em] uppercase font-mono">
                02 // ENGINEERING STANDARDS
              </span>
              <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight">
                لماذا نبني بمعايير تختلف عن السوق التقليدي؟
              </h2>
              <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                في XERIV نرفض القوالب الهشة والحلول المؤقتة. كل سطر كود وكل منهج تعليمي يخضع لهندسة صارمة تضمن السرعة، الأمان، وقابلية التوسع.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
                  <Server size={22} />
                </div>
                <div>
                  <h3 className="font-black text-white text-base mb-1">معمارية مرنة وعالية التحمّل</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    أنظمة مصممة للعمل تحت الضغط العالي مع دعم العمل المحلي (Offline-First) والمزامنة اللحظية دون فقدان أي معاملة.
                  </p>
                </div>
              </div>

              <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0">
                  <Sparkles size={22} />
                </div>
                <div>
                  <h3 className="font-black text-white text-base mb-1">ذكاء اصطناعي مدمج في النواة</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    لا نستخدم الذكاء الاصطناعي كزينة تسويقية، بل كمحرك إثراء وتحليل وأتمتة يختصر أسابيع من العمل إلى دقائق.
                  </p>
                </div>
              </div>

              <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                  <Code2 size={22} />
                </div>
                <div>
                  <h3 className="font-black text-white text-base mb-1">من المعرفة النظرية إلى الإنتاج الفعلي</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    كل كورس في Forge أو Deck يرتبط مباشرة ببنية مشاريع حقيقية قابلة للنشر والتسويق كمنتجات SaaS مستقلة.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* العمود الأيسر: بطاقة محاكاة نواة النظام */}
          <div className="lg:col-span-6">
            <div className="bg-[#080d1a] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,0,0,0.6)] relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
                  <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
                </div>
                <span className="text-xs font-mono text-slate-500" dir="ltr">
                  xeriv-core // system-topology.json
                </span>
              </div>

              <div className="space-y-4 font-mono text-xs" dir="ltr">
                <div className="bg-[#0b1120] border border-slate-800/90 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-cyan-400">
                    <span className="font-bold flex items-center gap-2">
                      <Terminal size={14} /> LAYER 01: ENTERPRISE KERNEL
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">ACTIVE</span>
                  </div>
                  <p className="text-slate-400">
                    Modular Monolith • RBAC Security • Ledger Integrity • Real-Time Telemetry
                  </p>
                </div>

                <div className="bg-[#0b1120] border border-slate-800/90 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-indigo-400">
                    <span className="font-bold flex items-center gap-2">
                      <Zap size={14} /> LAYER 02: INTELLIGENCE & PULSE
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">SYNCED</span>
                  </div>
                  <p className="text-slate-400">
                    AI Content Enrichment • Technical Radar • Algorithmic Market Signals
                  </p>
                </div>

                <div className="bg-[#0b1120] border border-slate-800/90 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-amber-400">
                    <span className="font-bold flex items-center gap-2">
                      <Compass size={14} /> LAYER 03: BUILDER ACCELERATOR
                    </span>
                    <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded">READY</span>
                  </div>
                  <p className="text-slate-400">
                    Forge Crash Courses • Interactive Decks • Vault Architectural Kits
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  جميع الوحدات متوافقة ومؤمّنة بالكامل
                </span>
                <Link to="/auth" className="text-cyan-400 hover:text-cyan-300 font-bold">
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
      <section className="relative py-24 px-6 bg-[#030712] border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-black text-indigo-400 tracking-[0.2em] uppercase font-mono">
                03 // XERIV PULSE RADAR
              </span>
              <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white">
                أحدث التحليلات من مرصد Pulse
              </h2>
            </div>
            <Link
              to="/pulse"
              className="inline-flex items-center gap-2 text-sm font-black text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-5 py-2.5 rounded-xl w-fit transition-all"
            >
              تصفح جميع المقالات <ArrowUpLeft size={16} />
            </Link>
          </div>

          {loadingPulse ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-3xl bg-[#0b1120] border border-slate-800 animate-pulse p-6"
                ></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestArticles.map((art) => (
                <Link
                  key={art._id}
                  to={art.isFallback ? '/pulse' : `/article/${art._id}`}
                  className="group bg-[#0b1120] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-7 flex flex-col justify-between transition-all hover:shadow-[0_0_30px_rgba(99,102,241,0.12)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                        {art.category || 'تقنية وهندسة'}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                        <Clock size={12} />
                        {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    <h3 className="heading-xeriv text-lg font-black text-white group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
                      {art.articleTitle}
                    </h3>

                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {art.articleExcerpt}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-slate-800/70 flex items-center justify-between text-xs font-black text-indigo-400">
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
      <section className="relative py-24 px-6 bg-[#050a16] border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black text-amber-400 tracking-[0.2em] uppercase font-mono">
              04 // EXECUTION PIPELINE
            </span>
            <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white">
              كيف تستفيد من منظومة XERIV؟
            </h2>
            <p className="text-sm text-slate-400">
              مسار متكامل ينقلك من متابعة أحدث التقنيات إلى امتلاك أنظمة برمجية تدرّ دخلاً حقيقياً.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-8 relative">
              <span className="text-5xl font-black font-mono text-slate-800/90 absolute top-6 left-6">
                01
              </span>
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6">
                <Activity size={24} />
              </div>
              <h3 className="heading-xeriv text-xl font-black text-white mb-3">
                ارصد الفرص والتقنيات
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                ابدأ يومك في <strong className="text-slate-200">Xeriv Pulse</strong> لاكتشاف التحولات الهندسية الجديدة، الأدوات الصاعدة، وتحليلات السوق التقني.
              </p>
            </div>

            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-8 relative">
              <span className="text-5xl font-black font-mono text-slate-800/90 absolute top-6 left-6">
                02
              </span>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-6">
                <BookOpen size={24} />
              </div>
              <h3 className="heading-xeriv text-xl font-black text-white mb-3">
                ابنِ وطوّر مهاراتك التطبيقية
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                ادخل إلى <strong className="text-slate-200">Forge</strong> و <strong className="text-slate-200">Decks</strong> واستخدم موارد <strong className="text-slate-200">Vault</strong> لبناء مشاريعك بسرعة مضاعفة واكتساب نقاط الخبرة (EXP).
              </p>
            </div>

            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-8 relative">
              <span className="text-5xl font-black font-mono text-slate-800/90 absolute top-6 left-6">
                03
              </span>
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-6">
                <Cpu size={24} />
              </div>
              <h3 className="heading-xeriv text-xl font-black text-white mb-3">
                أتمت أعمالك بأنظمة B2B
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                اعتمد على حلول <strong className="text-slate-200">Xeriv Systems</strong> لإدارة شركتك أو تداولاتك الخوارزمية عبر تراخيص موثقة ولوحة تحكم مركزية.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. دعوة الانضمام النهائية (Final CTA)      */}
      {/* ========================================= */}
      <section className="relative py-24 px-6 bg-[#030712] border-t border-slate-800/60">
        <div className="max-w-6xl mx-auto bg-gradient-to-br from-[#0b1120] via-[#0d172a] to-[#081224] border border-cyan-500/30 rounded-3xl p-10 md:p-16 relative overflow-hidden shadow-[0_0_60px_rgba(8,145,178,0.15)]">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="space-y-4 text-center lg:text-right max-w-2xl">
              <span className="inline-block text-xs font-black text-cyan-400 tracking-widest uppercase font-mono">
                JOIN THE XERIV ECOSYSTEM
              </span>
              <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight">
                جاهز للانتقال إلى المستوى الهندسي التالي؟
              </h2>
              <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                أنشئ حسابك المجاني الآن لتتبع تقدمك، حفظ الموارد الهندسية، وإدارة تراخيص أنظمة الأعمال الخاصة بك من مكان واحد.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 w-full lg:w-auto justify-center">
              <Link
                to="/auth"
                className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black px-8 py-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(8,145,178,0.4)] hover:scale-[1.02]"
              >
                ابدأ مجاناً الآن <ArrowUpLeft size={18} />
              </Link>
              <Link
                to="/forge"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-black px-8 py-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all"
              >
                استكشف الأكاديمية
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;