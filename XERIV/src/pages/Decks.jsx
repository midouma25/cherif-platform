import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GalleryHorizontalEnd,
  ArrowLeft,
  Layers,
  Search,
  Crosshair,
  GraduationCap,
  CheckCircle2,
  Target
} from 'lucide-react';
import XerivPageHero from '../components/XerivPageHero';

const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const getSavedCourseProgress = (deckId, totalModules) => {
  if (!deckId || !totalModules) return 0;
  try {
    const raw = localStorage.getItem(`xeriv_course_progress_${deckId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const doneCount = Array.isArray(parsed.completedModules) ? parsed.completedModules.length : 0;
    return Math.min(100, Math.round((doneCount / totalModules) * 100));
  } catch {
    return 0;
  }
};

const DeckCoverFallback = ({ title, slideTitle, isCourse }) => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#081020] via-[#050913] to-[#020408] p-6 pt-16 pb-16 flex flex-col justify-between overflow-hidden select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.16) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-emerald-500/15 rounded-full blur-[70px] pointer-events-none" />

    <div className="relative z-10 my-auto space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
        {isCourse ? <GraduationCap size={24} /> : <Crosshair size={22} />}
      </div>

      <h3 className="text-xl sm:text-2xl font-black text-white leading-snug line-clamp-4">
        {(slideTitle || title || 'كورس تطبيقي من الصفر').replace(/\*/g, '')}
      </h3>

      <div className="flex items-center gap-2">
        <div className="w-12 h-1 bg-gradient-to-l from-emerald-400 to-cyan-400 rounded-full" />
        <span className="text-[10px] font-mono text-emerald-400/80 uppercase" dir="ltr">
          {isCourse ? 'ZERO-TO-HERO LAB' : 'VISUAL PLAYBOOK'}
        </span>
      </div>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-white/[0.06] pt-3"
      dir="ltr"
    >
      <span>XERIV // ACADEMY</span>
      <span>4:5 COVER</span>
    </div>
  </div>
);

const Decks = () => {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    let isMounted = true;
    axios
      .get(`${API_BASE}/api/decks`)
      .then((res) => {
        if (isMounted && res.data?.success) {
          setDecks(res.data.data || []);
        }
      })
      .catch((err) => console.error('❌ خطأ في جلب الكورسات والأدلة:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    decks.forEach((d) => {
      if (d.category && typeof d.category === 'string') set.add(d.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [decks]);

  const filteredDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decks.filter((deck) => {
      const isCourse = Boolean(
        (deck.course && Array.isArray(deck.course.modules) && deck.course.modules.length > 0) ||
          (deck.blueprint && Array.isArray(deck.blueprint.modules) && deck.blueprint.modules.length > 0)
      );

      if (formatFilter === 'COURSE' && !isCourse) return false;
      if (formatFilter === 'DECK' && isCourse) return false;

      const matchesCat =
        selectedCategory === 'ALL' || (deck.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        deck.title,
        deck.articleTitle,
        deck.topic,
        deck.triggerKeyword,
        deck.targetOutcome,
        deck.excerpt,
        deck.articleExcerpt,
        deck.category
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [decks, searchQuery, formatFilter, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ========================================= */}
      {/* 1. الواجهة السينمائية لصفحة Decks         */}
      {/* ========================================= */}
      <XerivPageHero
        slotId="decks_hero"
        accent="emerald"
        badge="XERIV PRACTICAL ACADEMY & DECKS"
        titleLine1="الكورسات التطبيقية،"
        titleLine2="وأدلة التنفيذ الميداني."
        description="مسارات تطبيقية تبدأ معك من الصفر المطلق بالأكواد، القوالب، واختبارات التحقق الميداني — صُممت لتنفيذ الوعود المنشورة حرفياً."
        primaryAction={{
          label: 'استكشف المسارات والأدلة',
          onClick: () =>
            document.getElementById('decks-catalog')?.scrollIntoView({ behavior: 'smooth' }),
          icon: 'down'
        }}
        secondaryAction={{
          label: 'مختبر المشاريع (Forge)',
          to: '/forge'
        }}
        telemetry={[
          {
            label: 'Interactive Tracks',
            value: String(decks.length).padStart(2, '0'),
            sublabel: 'كورس تطبيقي ودليل بصري متاح',
            accent: 'emerald'
          },
          {
            label: 'Learning Curve',
            value: '0 → 1',
            sublabel: 'تدرج عملي من الصفر إلى الإطلاق',
            accent: 'cyan'
          },
          {
            label: 'Progress Sync',
            value: 'LOCAL',
            sublabel: 'حفظ تلقائي لتقدمك في كل وحدة',
            accent: 'indigo'
          },
          {
            label: 'Field Validation',
            value: '100%',
            sublabel: 'قوالب وأكواد مختبرة عملياً',
            accent: 'amber'
          }
        ]}
      />

      {/* ========================================= */}
      {/* 2. فهرس الكورسات والأدلة                  */}
      {/* ========================================= */}
      <div
        id="decks-catalog"
        className="max-w-7xl mx-auto px-6 lg:px-12 py-20 space-y-10 relative z-10 border-t border-white/[0.06]"
      >
        {/* أزرار التصفية + مربع البحث */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 bg-[#080E1C] p-1.5 rounded-2xl border border-white/[0.08]">
            {[
              { id: 'ALL', label: `الكل (${decks.length})` },
              { id: 'COURSE', label: '🎓 كورسات تطبيقية (Zero-to-Hero)' },
              { id: 'DECK', label: '🎴 أدلة بصرية' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFormatFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  formatFilter === tab.id
                    ? 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو الكلمة المفتاحية..."
              className="w-full bg-[#080E1C] border border-slate-800 focus:border-emerald-400/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                    : 'bg-[#080E1C] text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'كل التصنيفات' : cat}
              </button>
            ))}
          </div>
        )}

        {/* شبكة البطاقات */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[460px] rounded-3xl bg-[#080E1C] border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="text-center py-20 bg-[#080E1C] border border-slate-800 rounded-3xl space-y-3">
            <GalleryHorizontalEnd size={42} className="mx-auto text-slate-600" />
            <p className="text-slate-400 font-bold">
              {decks.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة بعد.'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDecks.map((deck) => {
              const deckIdentifier = deck._id || deck.id || deck.slug;
              const courseObj =
                deck.course || (Array.isArray(deck.blueprint?.modules) ? deck.blueprint : null);
              const isCourse = Boolean(
                courseObj && Array.isArray(courseObj.modules) && courseObj.modules.length > 0
              );
              const modulesCount = isCourse ? courseObj.modules.length : 0;

              const displayTitle = (
                (isCourse ? courseObj.hero?.title : null) ||
                deck.title ||
                deck.articleTitle ||
                deck.topic ||
                'مسار تطبيقي'
              ).replace(/\*/g, '');

              const displayExcerpt = (
                (isCourse ? courseObj.hero?.subtitle : null) ||
                deck.excerpt ||
                deck.articleExcerpt ||
                deck.caption ||
                ''
              ).replace(/\*/g, '');

              const targetOutcome =
                (isCourse ? courseObj.hero?.targetOutcome : null) || deck.targetOutcome || '';

              const slideCount = Math.max(
                modulesCount,
                Array.isArray(deck.images) ? deck.images.length : 0,
                Array.isArray(deck.slides) ? deck.slides.length : 0
              );

              const candidateCovers = [
                deck.coverImage,
                courseObj?.hero?.coverImage,
                ...(Array.isArray(deck.images) ? deck.images : [])
              ]
                .map(resolveMediaUrl)
                .filter(Boolean);

              const coverImg = candidateCovers.find((url) => !imgErrors[url]) || '';
              const hasValidCover = Boolean(coverImg);

              const rawDate = deck.publishedAt || deck.createdAt;
              const formattedDate = rawDate
                ? new Date(rawDate).toLocaleDateString('ar-DZ')
                : '';

              const progressPct = isCourse
                ? getSavedCourseProgress(deck._id || deckIdentifier, modulesCount)
                : 0;

              return (
                <Link
                  key={deckIdentifier}
                  to={`/decks/${deckIdentifier}`}
                  className="group bg-[#080E1C] border border-white/[0.08] hover:border-emerald-400/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)] hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#04070F]">
                    {hasValidCover ? (
                      <img
                        src={coverImg}
                        alt={displayTitle}
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [coverImg]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <DeckCoverFallback
                        title={displayTitle}
                        slideTitle={
                          isCourse ? courseObj.modules?.[0]?.title : deck.slides?.[0]?.title
                        }
                        isCourse={isCourse}
                      />
                    )}

                    <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur-md border border-white/15 text-emerald-300 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5">
                      {isCourse ? (
                        <>
                          <GraduationCap size={14} /> {modulesCount} وحدات تطبيقية
                        </>
                      ) : (
                        <>
                          <Layers size={13} /> {slideCount} شرائح
                        </>
                      )}
                    </div>

                    {deck.triggerKeyword && (
                      <div className="absolute top-3 left-3 bg-amber-950/90 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full">
                        💬 "{deck.triggerKeyword}"
                      </div>
                    )}

                    {progressPct > 0 && (
                      <div className="absolute bottom-3 inset-x-3 bg-slate-950/90 backdrop-blur-md border border-emerald-500/40 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={11} /> تقدمك المحفوظ
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-l from-emerald-400 to-cyan-400"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2 className="heading-xeriv text-lg font-black text-white group-hover:text-emerald-300 transition-colors line-clamp-2">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {displayExcerpt}
                      </p>
                      {targetOutcome && (
                        <div className="text-[11px] text-emerald-300/95 bg-emerald-950/30 border border-emerald-500/20 px-3 py-2 rounded-xl flex items-start gap-1.5 line-clamp-2">
                          <Target size={13} className="shrink-0 mt-0.5 text-emerald-400" />
                          <span>{targetOutcome}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500 font-mono text-[11px]">{formattedDate}</span>
                      <span className="text-emerald-400 flex items-center gap-1 group-hover:-translate-x-1 transition-transform">
                        {isCourse ? 'ابدأ التعلم والتطبيق' : 'تصفح الشرائح'} <ArrowLeft size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Decks;