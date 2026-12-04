import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GalleryHorizontalEnd,
  ArrowLeft,
  Layers,
  Sparkles,
  Search,
  Crosshair,
  Cpu
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const DeckCoverFallback = ({ title, category, slideTitle }) => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-6 flex flex-col justify-between overflow-hidden select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(6,182,212,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.14) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3">
      <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold" dir="ltr">
        XERIV // DECK
      </span>
      {category && (
        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
          {category}
        </span>
      )}
    </div>

    <div className="relative z-10 my-auto space-y-3">
      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
        <Crosshair size={18} />
      </div>
      <h3 className="text-xl font-black text-white leading-snug line-clamp-3">
        {(slideTitle || title || 'مخطط تنفيذي بصري').replace(/\*/g, '')}
      </h3>
      <div className="w-12 h-1 bg-gradient-to-l from-cyan-400 to-emerald-400 rounded-full" />
    </div>

    <div className="relative z-10 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
      <span>TACTICAL BLUEPRINT</span>
      <span className="text-cyan-400/80 font-bold" dir="ltr">XERIV.SYS</span>
    </div>
  </div>
);

const Decks = () => {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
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
      .catch((err) => console.error('❌ خطأ في جلب الأدلة البصرية:', err))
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
      const matchesCat =
        selectedCategory === 'ALL' || (deck.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        deck.title,
        deck.articleTitle,
        deck.topic,
        deck.excerpt,
        deck.articleExcerpt,
        deck.category
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [decks, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#030712] pt-28 pb-20 px-6 lg:px-12" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="border-b border-slate-800/80 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Sparkles size={14} /> XERIV VISUAL PLAYBOOKS
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              أدلة التنفيذ البصرية <span className="text-cyan-400">(Decks)</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-base max-w-2xl">
              مخططات هندسية مركّزة في شرائح سريعة قابلة للتصفح — من الفكرة والمعمارية إلى التطبيق العملي في XERIV Forge.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المخططات الهندسية..."
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-cyan-500/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black border transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? `الكل (${decks.length})` : cat}
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-3">
            <GalleryHorizontalEnd size={42} className="mx-auto text-slate-600" />
            <p className="text-slate-400 font-bold">
              {decks.length === 0
                ? 'لا توجد أدلة بصرية منشورة بعد.'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDecks.map((deck) => {
              const deckIdentifier = deck._id || deck.id || deck.slug;
              const displayTitle = (deck.title || deck.articleTitle || deck.topic || 'مخطط تنفيذي').replace(/\*/g, '');
              const displayExcerpt = (deck.excerpt || deck.articleExcerpt || deck.caption || '').replace(/\*/g, '');
              const slideCount = Math.max(
                Array.isArray(deck.images) ? deck.images.length : 0,
                Array.isArray(deck.slides) ? deck.slides.length : 0
              );
              const coverImg = deck.images?.[0];
              const hasValidCover = Boolean(coverImg) && !imgErrors[deckIdentifier];
              const rawDate = deck.publishedAt || deck.createdAt;
              const formattedDate = rawDate
                ? new Date(rawDate).toLocaleDateString('ar-DZ')
                : '';

              return (
                <Link
                  key={deckIdentifier}
                  to={`/decks/${deckIdentifier}`}
                  className="group bg-slate-900/70 border border-slate-800 hover:border-cyan-500/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-xl hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#05070A]">
                    {hasValidCover ? (
                      <img
                        src={coverImg}
                        alt={displayTitle}
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [deckIdentifier]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <DeckCoverFallback
                        title={displayTitle}
                        category={deck.category}
                        slideTitle={deck.slides?.[0]?.title}
                      />
                    )}

                    <div className="absolute top-3 right-3 bg-slate-950/85 backdrop-blur-md border border-slate-700 text-emerald-400 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5">
                      <Layers size={13} /> {slideCount} شرائح
                    </div>

                    {deck.isEnriched && (
                      <div className="absolute top-3 left-3 bg-cyan-950/90 backdrop-blur-md border border-cyan-500/40 text-cyan-300 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Cpu size={11} /> DEEP-DIVE
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h2 className="text-lg font-black text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                        {displayExcerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">{formattedDate}</span>
                      <span className="text-cyan-400 flex items-center gap-1 group-hover:-translate-x-1 transition-transform">
                        تصفح الشرائح <ArrowLeft size={14} />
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