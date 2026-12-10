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
  Layers
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import XerivPageHero from '../components/XerivPageHero';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const PulseSpotlightFallback = ({ category }) => (
  <div className="relative w-full aspect-video max-h-[380px] rounded-2xl overflow-hidden border border-indigo-500/25 bg-gradient-to-br from-[#070C1B] via-[#050914] to-[#03060E] flex flex-col justify-between p-6 select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
        backgroundSize: '32px 32px'
      }}
    />
    <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-indigo-500/20 rounded-full blur-[90px] pointer-events-none" />
    <div className="absolute -top-16 -right-16 w-72 h-72 bg-cyan-500/15 rounded-full blur-[90px] pointer-events-none" />

    <div className="relative z-10 flex items-center justify-between" dir="ltr">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 border border-indigo-500/30 text-[11px] font-mono font-bold text-indigo-300">
        <Radio size={13} className="text-cyan-400 animate-pulse" />
        XERIV PULSE // BRIEFING VIEWPORT
      </span>
      <span className="text-[11px] font-mono text-slate-400 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-white/10">
        SLOT: PULSE_FEATURED
      </span>
    </div>

    <div className="relative z-10 my-auto flex flex-col items-center text-center space-y-3 max-w-md mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-cyan-300 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
        <Cpu size={28} strokeWidth={1.5} />
      </div>
      <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">
        {category || 'SILICON VALLEY ARCHITECTURE BRIEF'}
      </p>
      <p className="text-xs text-slate-400 leading-relaxed">
        مساحة العرض السينمائي للمقال المميز — جاهزة لاستقبال الفيديو التحليلي أو الغلاف ثلاثي الأبعاد مباشرة من استوديو AutoFactory.
      </p>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-500 border-t border-white/[0.06] pt-3"
      dir="ltr"
    >
      <span>STREAM: CLOUDINARY_CDN_READY</span>
      <span className="text-emerald-400">● SSE LIVE SYNC</span>
    </div>
  </div>
);

const Pulse = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) =>
      [a.articleTitle, a.articleExcerpt, a.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [articles, searchQuery]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const featuredArticle = filteredArticles[0];
  const sidebarArticles = filteredArticles.slice(1, 5);
  const archiveGridArticles = filteredArticles.slice(5);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ========================================= */}
      {/* 1. الواجهة السينمائية لمرصد Pulse          */}
      {/* ========================================= */}
      <XerivPageHero
        slotId="pulse_hero"
        accent="indigo"
        badge="XERIV PULSE // TECHNICAL RADAR"
        titleLine1="نبض التكنولوجيا،"
        titleLine2="وتفكيك الأنظمة الحديثة."
        description="تحليلات معمارية معمّقة، تفكيك لبنية البرمجيات فائقة الأداء، وأسرار هندسة الذكاء الاصطناعي بأسلوب وادي السيليكون."
        primaryAction={{
          label: 'اقرأ أحدث التحليلات',
          onClick: () =>
            document.getElementById('pulse-feed')?.scrollIntoView({ behavior: 'smooth' }),
          icon: 'down'
        }}
        secondaryAction={{
          label: 'اشترك في النشرة الأسبوعية',
          to: '/auth'
        }}
        telemetry={[
          {
            label: 'Published Briefs',
            value: String(articles.length).padStart(2, '0'),
            sublabel: 'تحليل معماري وبحثي منشور',
            accent: 'indigo'
          },
          {
            label: 'Core Domains',
            value: 'AI / B2B',
            sublabel: 'تغطية هندسية لأهم التقنيات',
            accent: 'cyan'
          },
          {
            label: 'Content Standard',
            value: 'DEEP',
            sublabel: 'أبحاث تطبيقية بعيدة عن السطحية',
            accent: 'emerald'
          },
          {
            label: 'Dispatch Radar',
            value: 'LIVE',
            sublabel: 'تحديث مستمر لإصدارات المرصد',
            accent: 'amber'
          }
        ]}
      />

      {/* ========================================= */}
      {/* 2. مساحة المقالات والبحث                  */}
      {/* ========================================= */}
      <div
        id="pulse-feed"
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-12 relative z-10 border-t border-white/[0.06]"
      >
        {/* شريط البحث + بطاقة النشرة */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#080E1C] border border-white/[0.08] p-4 rounded-3xl">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في أرشيف التحليلات الهندسية..."
              className="w-full bg-[#030712] border border-slate-800 focus:border-indigo-500/60 rounded-2xl pr-11 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block">
                WEEKLY DISPATCH
              </span>
              <p className="text-white font-bold text-xs">استقبل شفراتنا الهندسية أسبوعياً</p>
            </div>
            <Link
              to="/auth"
              className="bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-black px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Sparkles size={13} />
              <span>اشترك</span>
            </Link>
          </div>
        </div>

        {/* المحتوى الرئيسي للمقالات */}
        {loading ? (
          <div className="flex flex-col justify-center items-center py-24 text-indigo-400 gap-3">
            <Loader2 size={42} className="animate-spin" />
            <span className="text-xs font-mono text-slate-400">LOADING_PULSE_FEED...</span>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-[#080E1C] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <Activity size={42} className="mx-auto text-indigo-400/50" />
            <h3 className="text-xl font-black text-white">لا توجد مقالات مطابقة حالياً</h3>
            <p className="text-sm text-slate-400">
              استخدم استوديو AutoFactory لتوليد ونشر تحليلات تقنية جديدة إلى المرصد.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* العمود الرئيسي (8 أعمدة): المقال المميز + المسرح البصري */}
              {featuredArticle && (
                <article className="lg:col-span-8 bg-[#080E1C] border border-white/[0.08] hover:border-indigo-500/40 rounded-3xl p-6 md:p-8 transition-all duration-300 relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
                  <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-[90px] pointer-events-none" />

                  <div className="relative z-10 space-y-6">
                    {/* الشريط العلوي للبطاقة */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 bg-indigo-500/15 text-indigo-300 text-xs font-black px-3.5 py-1.5 rounded-xl border border-indigo-500/30">
                          <Zap size={14} className="text-amber-400" />
                          <span>مقال مميز (أحدث إصدار)</span>
                        </span>
                        <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2.5 py-1 rounded-lg">
                          {featuredArticle.category || 'XERIV Exclusive'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                        <Clock size={13} className="text-indigo-400" />
                        <span>{formatDate(featuredArticle.createdAt)}</span>
                      </div>
                    </div>

                    {/* المساحة البصرية السينمائية المخصصة (فيديو أو صورة 3D من AutoFactory) */}
                    <XerivDynamicSlot
                      slotId="pulse_featured"
                      variant="showcase"
                      className="w-full aspect-video max-h-[380px]"
                      fallback={<PulseSpotlightFallback category={featuredArticle.category} />}
                    />

                    {/* عنوان المقال والملخص */}
                    <div className="space-y-4 pt-1">
                      <Link to={`/article/${featuredArticle._id}`} className="block group">
                        <h2 className="heading-xeriv text-2xl sm:text-3xl md:text-4xl font-black text-white leading-snug group-hover:text-indigo-300 transition-colors">
                          {featuredArticle.articleTitle}
                        </h2>
                      </Link>

                      <p className="text-slate-400 text-sm sm:text-base md:text-lg leading-relaxed">
                        {featuredArticle.articleExcerpt}
                      </p>
                    </div>

                    {/* شريط الإجراء السفلي */}
                    <div className="pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Layers size={14} className="text-cyan-400" />
                        <span>تحليل معماري متكامل • بواسطة فريق XERIV</span>
                      </div>

                      <Link
                        to={`/article/${featuredArticle._id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs transition-all shadow-[0_0_25px_rgba(99,102,241,0.3)]"
                      >
                        <span>اقرأ التحليل الكامل</span>
                        <ArrowUpLeft size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* العمود الجانبي (4 أعمدة): أحدث الإصدارات */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <h3 className="text-xs font-black text-slate-300 tracking-widest uppercase flex items-center gap-2">
                    <BookOpen size={15} className="text-cyan-400" />
                    <span>إصدارات المرصد الأخيرة</span>
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500">
                    {articles.length} POSTS
                  </span>
                </div>

                {sidebarArticles.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#080E1C] border border-slate-800/80 text-xs text-slate-400 leading-relaxed">
                    هذا هو أحدث مقال منشور حالياً. سيتم عرض الإصدارات الإضافية هنا تلقائياً عند نشرها.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sidebarArticles.map((article) => (
                      <Link
                        key={article._id}
                        to={`/article/${article._id}`}
                        className="group block bg-[#080E1C] border border-white/[0.07] hover:border-indigo-500/45 rounded-2xl p-5 transition-all hover:bg-[#0B1326] hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2.5">
                          <span className="uppercase text-indigo-400 font-mono">
                            {article.category || 'Tech & Auto'}
                          </span>
                          <span>{formatDate(article.createdAt)}</span>
                        </div>
                        <h4 className="heading-xeriv text-base font-black text-slate-100 mb-2 group-hover:text-cyan-300 transition-colors leading-snug line-clamp-2">
                          {article.articleTitle}
                        </h4>
                        <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                          {article.articleExcerpt}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </aside>
            </div>

            {/* شبكة الأرشيف الإضافية إذا كان هناك أكثر من 5 مقالات */}
            {archiveGridArticles.length > 0 && (
              <section className="pt-8 border-t border-slate-800/70 space-y-6">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Layers size={18} className="text-indigo-400" />
                  <span>الأرشيف الهندسي الكامل</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {archiveGridArticles.map((article) => (
                    <Link
                      key={article._id}
                      to={`/article/${article._id}`}
                      className="group bg-[#080E1C] border border-white/[0.07] hover:border-cyan-500/40 rounded-2xl p-6 flex flex-col justify-between transition-all"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span className="text-cyan-400">{article.category || 'Engineering'}</span>
                          <span>{formatDate(article.createdAt)}</span>
                        </div>
                        <h4 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                          {article.articleTitle}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                          {article.articleExcerpt}
                        </p>
                      </div>
                      <div className="pt-4 mt-4 border-t border-slate-800/70 flex items-center justify-between text-xs font-bold text-indigo-400">
                        <span>قراءة المقال</span>
                        <ArrowUpLeft size={15} />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Pulse;