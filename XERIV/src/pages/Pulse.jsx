import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Activity,
  Clock,
  ArrowUpLeft,
  Zap,
  Sparkles,
  BookOpen,
  Loader2,
  Search,
  Radio,
  Cpu,
  Layers,
  Flame,
  Compass
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const RADAR_TICKER_ITEMS = [
  'AUTONOMOUS AGENTS // MULTI-MODEL ROUTING',
  'OFFLINE-FIRST LEDGERS // SUB-100MS SYNC',
  'QUANTITATIVE EXECUTION // LOW-LATENCY PIPELINES',
  'LOCAL LLM INFERENCE // SOVEREIGN INFRASTRUCTURE',
  'SYSTEM DESIGN // ZERO-DOWNTIME ARCHITECTURE'
];

const PulseSpotlightFallback = ({ category }) => (
  <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-indigo-500/30 bg-gradient-to-br from-[#070C1B] via-[#050914] to-[#03060E] flex flex-col justify-between p-5 select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
        backgroundSize: '28px 28px'
      }}
    />
    <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] pointer-events-none" />
    <div className="absolute -top-16 -right-16 w-64 h-64 bg-cyan-500/15 rounded-full blur-[80px] pointer-events-none" />

    <div className="relative z-10 flex items-center justify-between" dir="ltr">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/85 border border-indigo-500/35 text-[10px] font-mono font-bold text-indigo-300">
        <Radio size={12} className="text-cyan-400 animate-pulse" />
        XERIV PULSE // LEAD BRIEF
      </span>
      <span className="text-[10px] font-mono text-slate-400 bg-slate-950/75 px-2.5 py-1 rounded-lg border border-white/10">
        PULSE_FEATURED
      </span>
    </div>

    <div className="relative z-10 my-auto flex flex-col items-center text-center space-y-2.5 max-w-sm mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/35 flex items-center justify-center text-cyan-300 shadow-[0_0_25px_rgba(99,102,241,0.25)]">
        <Cpu size={24} strokeWidth={1.6} />
      </div>
      <p className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
        {category || 'SILICON VALLEY ARCHITECTURE BRIEF'}
      </p>
      <p className="text-xs text-slate-400 leading-relaxed">
        نافذة العرض التحليلي للمقال الرئيسي — جاهزة للبث المباشر من استوديو AutoFactory.
      </p>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-white/[0.06] pt-2.5"
      dir="ltr"
    >
      <span>CDN: CLOUDINARY_STREAM</span>
      <span className="text-emerald-400">● LIVE RADAR</span>
    </div>
  </div>
);

const estimateReadMinutes = (article) => {
  const sectionsLen = Array.isArray(article?.sections) ? article.sections.length : 0;
  if (sectionsLen > 0) return Math.max(4, sectionsLen * 2);
  const textLen = (article?.articleExcerpt || '').length;
  return textLen > 180 ? 7 : 5;
};

const Pulse = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest`);
        if (res.data?.success) {
          const pureArticles = (res.data.data || []).filter(
            (item) =>
              item.contentType !== 'crash_course' &&
              item.contentType !== 'deck' &&
              item.studioType !== 'business_saas' &&
              item.studioType !== 'roadmap_steps'
          );
          setArticles(pureArticles);
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    articles.forEach((a) => {
      if (a.category && typeof a.category === 'string') {
        set.add(a.category.trim());
      }
    });
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === 'ALL' || (a.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      return [a.articleTitle, a.articleExcerpt, a.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [articles, searchQuery, selectedCategory]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const leadArticle = filteredArticles[0] || articles[0];
  const feedArticles = useMemo(() => {
    if (!leadArticle) return filteredArticles;
    return filteredArticles.filter((item) => item._id !== leadArticle._id);
  }, [filteredArticles, leadArticle]);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ===================================================================== */}
      {/* 1. الواجهة التحريرية الحية (Editorial Radar + Integrated Lead Brief)  */}
      {/* ===================================================================== */}
      <section className="relative w-full overflow-hidden pt-24 pb-16 border-b border-white/[0.07]">
        {/* الفيديو الخلفي الديناميكي المربوط بـ AutoFactory */}
        <XerivDynamicSlot
          slotId="pulse_hero"
          variant="background"
          className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen pointer-events-none"
          fallback={
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen pointer-events-none"
            >
              <source
                src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4"
                type="video/mp4"
              />
            </video>
          }
        />

        {/* شبكة رادار نيلية وأقنعة تباين تحريرية */}
        <div
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.18) 1px, transparent 1px)',
            backgroundSize: '44px 44px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/75 to-[#030712] pointer-events-none" />

        {/* شريط الرادار الحي العلوي (Live Dispatch Bar) */}
        <div className="relative z-10 border-y border-indigo-500/20 bg-slate-950/75 backdrop-blur-xl py-2.5 px-6 mb-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 text-xs font-mono font-black text-indigo-400 shrink-0">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span>PULSE RADAR // LIVE</span>
            </div>
            <div
              className="flex items-center gap-6 text-[11px] font-mono text-slate-400 shrink-0"
              dir="ltr"
            >
              {RADAR_TICKER_ITEMS.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2">
                  <span className="text-indigo-500">◆</span>
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* التخطيط التحريري المزدوج: عنوان المرصد + بطاقة التحليل الرئيسي مباشرة */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة): هوية المرصد + البحث والتصفية الفورية */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 text-xs font-mono font-black tracking-wider uppercase">
              <Activity size={14} className="text-indigo-400" />
              <span>XERIV PULSE // ENGINEERING JOURNAL</span>
            </div>

            <h1 className="heading-xeriv text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.14] tracking-tight">
              نبض التكنولوجيا، <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-indigo-300 via-blue-400 to-cyan-300">
                وتفكيك الأنظمة الحديثة.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed font-medium">
              تحليلات معمارية معمّقة، تفكيك لبنية البرمجيات فائقة الأداء، وأسرار هندسة الذكاء الاصطناعي بعيداً عن الضجيج التسويقي.
            </p>

            {/* مربع البحث المدمج في الواجهة */}
            <div className="relative max-w-xl pt-1">
              <Search
                size={17}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الأبحاث والتحليلات المعمارية..."
                className="w-full bg-slate-950/90 border border-indigo-500/30 focus:border-indigo-400 rounded-2xl pr-12 pl-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)] transition-all"
              />
            </div>

            {/* أزرار التصنيفات التفاعلية */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                        : 'bg-slate-950/75 text-slate-400 border-white/10 hover:border-indigo-500/40 hover:text-white'
                    }`}
                  >
                    {cat === 'ALL' ? `جميع الإصدارات (${articles.length})` : cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* العمود الأيسر (6 أعمدة): بطاقة التحليل الرئيسي المباشر (Lead Story) */}
          <div className="lg:col-span-6">
            {loading ? (
              <div className="h-[420px] rounded-3xl bg-[#080E1C]/90 border border-indigo-500/20 flex flex-col items-center justify-center gap-3 text-indigo-400">
                <Loader2 size={36} className="animate-spin" />
                <span className="text-xs font-mono">SYNCING_LEAD_DISPATCH...</span>
              </div>
            ) : leadArticle ? (
              <article className="bg-[#080E1C]/90 backdrop-blur-2xl border border-indigo-500/30 hover:border-indigo-400/60 rounded-3xl p-6 shadow-[0_25px_70px_rgba(0,0,0,0.8)] transition-all relative overflow-hidden group">
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />

                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 bg-indigo-500/15 text-indigo-300 text-[11px] font-black px-3 py-1 rounded-xl border border-indigo-500/30">
                    <Flame size={13} className="text-amber-400" />
                    <span>التحليل الرئيسي (Lead Brief)</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Clock size={12} className="text-cyan-400" />
                    {estimateReadMinutes(leadArticle)} دقائق قراءة
                  </span>
                </div>

                {/* منفذ العرض السينمائي للمقال الرئيسي */}
                <XerivDynamicSlot
                  slotId="pulse_featured"
                  variant="showcase"
                  className="w-full aspect-video mb-5"
                  fallback={<PulseSpotlightFallback category={leadArticle.category} />}
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-400 font-bold">
                      {leadArticle.category || 'XERIV Exclusive'}
                    </span>
                    <span className="text-slate-500">{formatDate(leadArticle.createdAt)}</span>
                  </div>

                  <Link to={`/article/${leadArticle._id}`} className="block">
                    <h2 className="heading-xeriv text-xl sm:text-2xl font-black text-white group-hover:text-indigo-300 transition-colors leading-snug line-clamp-2">
                      {leadArticle.articleTitle}
                    </h2>
                  </Link>

                  <p className="text-xs sm:text-sm text-slate-400 line-clamp-2 leading-relaxed">
                    {leadArticle.articleExcerpt}
                  </p>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-mono">
                      BY XERIV RESEARCH LAB
                    </span>
                    <Link
                      to={`/article/${leadArticle._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)]"
                    >
                      <span>اقرأ التحليل الكامل</span>
                      <ArrowUpLeft size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ) : (
              <div className="rounded-3xl bg-[#080E1C]/90 border border-slate-800 p-10 text-center space-y-2">
                <Activity size={36} className="mx-auto text-indigo-400/50" />
                <p className="text-sm font-bold text-white">المرصد جاهز لاستقبال أول إصدار</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. أرشيف المرصد والقائمة الجانبية (Editorial Stream + Radar Sidebar)  */}
      {/* ===================================================================== */}
      <div className="w-full max-w-7xl mx-auto px-6 py-16 space-y-12 relative z-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-60 rounded-3xl bg-[#080E1C] border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-[#080E1C] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <Activity size={42} className="mx-auto text-indigo-400/50" />
            <h3 className="text-xl font-black text-white">لا توجد مقالات مطابقة لبحثك</h3>
            <p className="text-sm text-slate-400">
              جرّب تغيير كلمة البحث أو اختيار تصنيف آخر من شريط الرادار العلوي.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الرئيسية للتحليلات (8 أعمدة) */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h2 className="heading-xeriv text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                  <Layers size={20} className="text-indigo-400" />
                  <span>أحدث الأبحاث والتفكيكات المعمارية</span>
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  {feedArticles.length} ARCHIVED BRIEFS
                </span>
              </div>

              {feedArticles.length === 0 ? (
                <div className="bg-[#080E1C] border border-white/[0.07] rounded-3xl p-10 text-center text-sm text-slate-400">
                  يُعرض المقال الوحيد المتطابق في نافذة التحليل الرئيسي أعلاه.
                </div>
              ) : (
                <div className="space-y-4">
                  {feedArticles.map((article, idx) => (
                    <Link
                      key={article._id}
                      to={`/article/${article._id}`}
                      className="group block bg-[#080E1C] border border-white/[0.07] hover:border-indigo-500/45 rounded-3xl p-6 sm:p-7 transition-all hover:bg-[#0A1122] hover:shadow-[0_15px_45px_rgba(99,102,241,0.1)]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-3 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono text-[11px] font-black text-slate-500">
                              #{String(idx + 2).padStart(2, '0')}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold text-[11px]">
                              {article.category || 'Engineering'}
                            </span>
                            <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                              <Clock size={12} /> {formatDate(article.createdAt)}
                            </span>
                            <span className="text-cyan-400/80 font-mono text-[11px]">
                              • {estimateReadMinutes(article)} د قراءة
                            </span>
                          </div>

                          <h3 className="heading-xeriv text-xl font-black text-white group-hover:text-indigo-300 transition-colors leading-snug">
                            {article.articleTitle}
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
                            {article.articleExcerpt}
                          </p>
                        </div>

                        <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-slate-800 group-hover:bg-indigo-500 group-hover:border-indigo-400 text-slate-400 group-hover:text-white flex items-center justify-center shrink-0 transition-all self-end sm:self-center">
                          <ArrowUpLeft size={19} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* العمود الجانبي (4 أعمدة): النشرة الهندسية + مؤشر القراءة السريعة */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* بطاقة النشرة الأسبوعية */}
              <div className="bg-gradient-to-br from-indigo-950/50 via-[#080E1C] to-[#050A15] border border-indigo-500/30 rounded-3xl p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-black text-cyan-400 uppercase tracking-wider">
                  <Zap size={14} />
                  <span>WEEKLY ENGINEERING DISPATCH</span>
                </div>
                <h3 className="heading-xeriv text-lg font-black text-white leading-snug">
                  احصل على ملخصات الهندسة والذكاء الاصطناعي في بريدك
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  نشرة أسبوعية مركّزة للمؤسسين والمهندسين تحتوي على مخططات معمارية وأدوات إنتاجية مختبرة.
                </p>
                <Link
                  to="/auth"
                  className="w-full py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(99,102,241,0.3)]"
                >
                  <Sparkles size={15} />
                  <span>انضم لقائمة المهندسين مجاناً</span>
                </Link>
              </div>

              {/* بطاقة الانتقال للأكاديمية */}
              <div className="bg-[#080E1C] border border-white/[0.08] rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-black text-amber-400">
                  <Compass size={16} />
                  <span>هل تريد تطبيق ما تقرأه عملياً؟</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  انتقل من القراءة النظرية إلى بناء مشاريع كاملة بالأكواد الجاهزة داخل مختبر{' '}
                  <strong className="text-slate-200">XERIV Forge</strong>.
                </p>
                <Link
                  to="/forge"
                  className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300 hover:text-amber-200"
                >
                  <BookOpen size={14} />
                  <span>افتح الكراش كورسات التطبيقية</span>
                  <ArrowUpLeft size={14} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pulse;