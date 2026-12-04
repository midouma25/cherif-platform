import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ChevronRight,
  ChevronLeft,
  GraduationCap,
  BookOpen,
  Share2,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  LayoutGrid,
  Crosshair,
  Terminal,
  Copy,
  Check,
  Maximize2,
  X,
  Layers,
  Cpu,
  Sparkles,
  AlertTriangle,
  Activity,
  Code2,
  RefreshCw
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const normalizeInternalRoute = (url, prefix, fallback) => {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || fallback;
    }
  } catch {}
  if (trimmed.startsWith('/')) return trimmed;
  return `${prefix}/${trimmed}`;
};

const renderHighlightedText = (text) => {
  if (!text || typeof text !== 'string') return null;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="text-white font-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span
          key={idx}
          className="inline-block text-cyan-300 font-black bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-md mx-0.5"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const SynthesizedTacticalCard = ({ slide, index, total, title, category }) => {
  const cleanSlideTitle = (slide?.title || `المرحلة التنفيذية ${index + 1}`).replace(/\*/g, '');
  const slideNumber = String(index + 1).padStart(2, '0');
  const totalNumber = String(total).padStart(2, '0');

  return (
    <div className="relative w-full aspect-[4/5] bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-7 flex flex-col justify-between overflow-hidden select-none">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(6,182,212,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px'
        }}
      />
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400/60" />
      <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400/60" />
      <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-emerald-400/60" />
      <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-emerald-400/60" />

      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/90 pb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-mono tracking-widest text-cyan-400 uppercase font-bold" dir="ltr">
            XERIV // BRIEFING
          </span>
        </div>
        <span
          dir="ltr"
          className="font-mono text-xs font-black text-slate-300 bg-slate-900/90 border border-slate-700/80 px-2.5 py-1 rounded-lg"
        >
          {slideNumber} / {totalNumber}
        </span>
      </div>

      <div className="relative z-10 my-auto space-y-5 py-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
          <Crosshair size={12} />
          <span>{category || 'مخطط تنفيذي'}</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-white leading-snug tracking-tight">
          {cleanSlideTitle}
        </h3>

        <div className="w-14 h-1 bg-gradient-to-l from-cyan-400 to-emerald-400 rounded-full" />

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
          {renderHighlightedText(slide?.text || '')}
        </p>
      </div>

      <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span className="truncate max-w-[220px]">{title}</span>
        <span className="text-cyan-400/80 font-bold" dir="ltr">XERIV.SYS</span>
      </div>
    </div>
  );
};

const DeckDetails = () => {
  const { slug, id } = useParams();
  const deckParam = id || slug;

  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState('focus');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);
  const [imgErrors, setImgErrors] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const autoEnrichedIdsRef = useRef(new Set());

  const triggerDeepEnrichment = useCallback(async (targetId, force = false) => {
    if (!targetId) return;
    setEnriching(true);
    setEnrichError('');
    try {
      const res = await axios.post(
        `${API_BASE}/api/decks/${encodeURIComponent(targetId)}/enrich`,
        { force }
      );
      if (res.data?.success && res.data?.data) {
        setDeck(res.data.data);
      }
    } catch (err) {
      const status = err.response?.status;
      console.warn('⚠️ تعذر تشغيل المسار التوليدي للتعميق:', status || err.message);
      if (status === 404) {
        setEnrichError('مسار التعميق غير مفعّل بعد على السيرفر — أعد تشغيل الباك-إند على المنفذ 5001.');
      } else {
        setEnrichError('تعذر توليد التحليل العميق حالياً؛ يتم عرض الملخص الأساسي.');
      }
    } finally {
      setEnriching(false);
    }
  }, []);

  useEffect(() => {
    if (!deckParam) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setDeck(null);
    setActiveIdx(0);
    setImgErrors({});
    setLightboxOpen(false);
    setEnrichError('');

    axios
      .get(`${API_BASE}/api/decks/${encodeURIComponent(deckParam)}`, {
        signal: controller.signal
      })
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          const loadedDeck = res.data.data;
          setDeck(loadedDeck);

          const resolvedId = String(loadedDeck._id || deckParam);
          const slidesArr = Array.isArray(loadedDeck.slides) ? loadedDeck.slides : [];
          const needsEnrichment =
            slidesArr.length > 0 &&
            !slidesArr.every((s) => s?.deepDive && s.deepDive.deepExplanation);

          if (needsEnrichment && !autoEnrichedIdsRef.current.has(resolvedId)) {
            autoEnrichedIdsRef.current.add(resolvedId);
            triggerDeepEnrichment(resolvedId, false);
          }
        } else {
          setNotFound(true);
        }
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        console.error('❌ خطأ في تحميل الدليل البصري:', err.response?.data || err.message);
        setNotFound(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [deckParam, triggerDeepEnrichment]);

  const totalSlides = useMemo(() => {
    if (!deck) return 0;
    const imgCount = Array.isArray(deck.images) ? deck.images.length : 0;
    const slideCount = Array.isArray(deck.slides) ? deck.slides.length : 0;
    return Math.max(imgCount, slideCount);
  }, [deck]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!totalSlides) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false);
        return;
      }
      if (viewMode !== 'focus' && !lightboxOpen) return;

      if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => Math.min(prev + 1, totalSlides - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalSlides, viewMode, lightboxOpen]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] pt-28 pb-20 px-4 sm:px-8" dir="rtl">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-slate-900 rounded-xl" />
          <div className="h-28 w-full bg-slate-900/80 rounded-3xl border border-slate-800" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 h-[520px] bg-slate-900/70 rounded-3xl border border-slate-800" />
            <div className="lg:col-span-7 h-[520px] bg-slate-900/70 rounded-3xl border border-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !deck || totalSlides === 0) {
    return (
      <div className="min-h-screen bg-[#030712] pt-32 px-6 text-center space-y-5" dir="rtl">
        <AlertCircle size={46} className="mx-auto text-rose-400" />
        <h2 className="text-2xl font-black text-white">هذا الدليل البصري غير موجود أو تم حذفه</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          تأكد من صحة الرابط أو ارجع إلى مكتبة الأدلة البصرية لتصفح أحدث المخططات المنشورة.
        </p>
        <Link
          to="/decks"
          className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3 rounded-xl text-sm transition-all"
        >
          <ArrowRight size={16} /> العودة إلى جميع الأدلة البصرية
        </Link>
      </div>
    );
  }

  const deckTitle = deck.title || deck.articleTitle || deck.topic || 'مخطط تنفيذي بصري';
  const deckExcerpt = deck.excerpt || deck.articleExcerpt || deck.caption || '';
  const forgeTarget = normalizeInternalRoute(
    deck.forgeCourseUrl || deck.forgeCourseSlug,
    '/forge',
    '/forge'
  );
  const pulseTarget = normalizeInternalRoute(
    deck.pulseArticleUrl || deck.pulseArticleSlug,
    '/article',
    '/pulse'
  );

  const currentSlide = deck.slides?.[activeIdx] || null;
  const deepDive = currentSlide?.deepDive || null;
  const currentImage = deck.images?.[activeIdx] || null;
  const hasValidImage = Boolean(currentImage) && !imgErrors[activeIdx];

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = (codeText, idx) => {
    if (!codeText) return;
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  const handleCopyFullBrief = () => {
    const lines = [
      `# ${deckTitle.replace(/\*/g, '')}`,
      deckExcerpt ? `> ${deckExcerpt.replace(/\*/g, '')}` : '',
      '',
      ...(deck.slides || []).map((s, i) => {
        const cleanTitle = (s.title || `المرحلة ${i + 1}`).replace(/\*/g, '');
        const cleanText = (s.text || '').replace(/\*/g, '');
        const dd = s.deepDive;
        const block = [`## ${i + 1}. ${cleanTitle}`, cleanText];
        if (dd?.deepExplanation) {
          block.push(`\n**التحليل الهندسي:** ${dd.deepExplanation.replace(/\*/g, '')}`);
        }
        if (dd?.realWorldScenario) {
          block.push(`**السيناريو العملي:** ${dd.realWorldScenario.replace(/\*/g, '')}`);
        }
        if (Array.isArray(dd?.actionableSteps) && dd.actionableSteps.length > 0) {
          block.push(
            `**خطوات التنفيذ:**\n${dd.actionableSteps
              .map((st, k) => `  ${k + 1}. ${String(st).replace(/\*/g, '')}`)
              .join('\n')}`
          );
        }
        if (dd?.blueprintCode) {
          block.push(`**${dd.blueprintTitle || 'قالب التطبيق'}:**\n\`\`\`\n${dd.blueprintCode}\n\`\`\``);
        }
        return block.join('\n');
      }),
      '',
      `الرابط: ${window.location.href}`
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden" dir="rtl">
      <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[900px] h-[340px] bg-cyan-500/5 blur-[130px] rounded-full" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        {/* 1. شريط القيادة العلوي */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <Link
            to="/decks"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
          >
            <ArrowRight size={15} /> العودة إلى غرفة الأدلة البصرية
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-slate-900/90 border border-slate-800 p-1 rounded-xl flex items-center gap-1">
              <button
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                  viewMode === 'focus'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Crosshair size={13} /> غرفة القيادة
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid size={13} /> الخريطة الكاملة ({totalSlides})
              </button>
            </div>

            <button
              onClick={() => triggerDeepEnrichment(deck._id || deckParam, true)}
              disabled={enriching}
              className="bg-slate-900/90 border border-cyan-500/30 hover:border-cyan-400 text-xs font-black text-cyan-300 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
              title="إعادة توليد وتعميق التحليل الهندسي لجميع الشرائح"
            >
              <RefreshCw size={13} className={enriching ? 'animate-spin' : ''} />
              {enriching ? 'جاري التعميق...' : 'تعميق بالذكاء الاصطناعي'}
            </button>

            <button
              onClick={handleCopyFullBrief}
              className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
            >
              {copiedBrief ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copiedBrief ? 'تم نسخ الملف الكامل' : 'نسخ الملف الهندسي'}
            </button>

            <button
              onClick={handleShareLink}
              className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
            >
              {copiedLink ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Share2 size={14} />}
              {copiedLink ? 'تم النسخ' : 'مشاركة'}
            </button>
          </div>
        </div>

        {/* 2. رأس الملف الاستراتيجي */}
        <div className="bg-gradient-to-l from-slate-900/90 via-slate-900/60 to-[#060B16] border border-slate-800/90 rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Terminal size={12} /> TACTICAL PLAYBOOK • {totalSlides} PHASES
              </span>
              {deck.category && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-950 border border-slate-800 text-cyan-400">
                  {deck.category}
                </span>
              )}
              {deck.isEnriched && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-black bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  <Sparkles size={11} /> DEEP-DIVE ENRICHED
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight tracking-tight">
              {deckTitle.replace(/\*/g, '')}
            </h1>

            {deckExcerpt && (
              <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
                {deckExcerpt.replace(/\*/g, '')}
              </p>
            )}
          </div>

          <div className="shrink-0 bg-slate-950/90 border border-slate-800 rounded-2xl p-4 min-w-[210px] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-bold">نسبة الاستيعاب</span>
              <span className="font-mono font-black text-cyan-400">
                {Math.round(((activeIdx + 1) / totalSlides) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-cyan-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${((activeIdx + 1) / totalSlides) * 100}%` }}
              />
            </div>
            <div dir="ltr" className="text-[11px] font-mono text-slate-500 text-left">
              PHASE {String(activeIdx + 1).padStart(2, '0')} OF {String(totalSlides).padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* شريط حالة المسار التوليدي */}
        {enriching && (
          <div className="bg-cyan-950/30 border border-cyan-500/30 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-cyan-300">
              <Cpu size={18} className="animate-pulse text-cyan-400 shrink-0" />
              <span>
                المسار التوليدي قيد التشغيل: يتم الآن تفكيك الشرائح واستخراج التحليل الهندسي، خطوات التنفيذ، وقوالب التطبيق...
              </span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400/80 hidden sm:inline" dir="ltr">
              SYNTHESIZING DOSSIER...
            </span>
          </div>
        )}

        {enrichError && (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl px-5 py-3 text-xs font-bold text-amber-300">
            {enrichError}
          </div>
        )}

        {/* 3. منطقة العرض الرئيسية */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: totalSlides }).map((_, idx) => {
              const s = deck.slides?.[idx];
              const dd = s?.deepDive;
              const img = deck.images?.[idx];
              const valid = Boolean(img) && !imgErrors[idx];

              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveIdx(idx);
                    setViewMode('focus');
                  }}
                  className="group cursor-pointer bg-slate-900/70 border border-slate-800 hover:border-cyan-500/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-xl hover:-translate-y-1"
                >
                  <div className="relative w-full overflow-hidden bg-[#05070A]">
                    {valid ? (
                      <img
                        src={img}
                        alt={`Slide ${idx + 1}`}
                        onError={() => setImgErrors((prev) => ({ ...prev, [idx]: true }))}
                        className="w-full h-auto block group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <SynthesizedTacticalCard
                        slide={s}
                        index={idx}
                        total={totalSlides}
                        title={deckTitle}
                        category={deck.category}
                      />
                    )}
                    <div
                      dir="ltr"
                      className="absolute top-3 right-3 bg-slate-950/90 border border-slate-700 text-cyan-400 font-mono text-xs font-black px-2.5 py-1 rounded-lg"
                    >
                      #{String(idx + 1).padStart(2, '0')}
                    </div>
                  </div>

                  {s && (
                    <div className="p-5 space-y-2.5 border-t border-slate-800/80 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="text-base font-black text-white group-hover:text-cyan-400 transition-colors">
                          {(s.title || `الخطوة ${idx + 1}`).replace(/\*/g, '')}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                          {dd?.deepExplanation
                            ? renderHighlightedText(dd.deepExplanation)
                            : renderHighlightedText(s.text)}
                        </p>
                      </div>

                      {dd?.actionableSteps?.length > 0 && (
                        <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between text-[11px] font-bold text-emerald-400">
                          <span>{dd.actionableSteps.length} خطوات تنفيذية + قالب جاهز</span>
                          <span>فتح التفاصيل ◄</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* العمود الأيمن: الشريحة البصرية + أرقام التنقل */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center space-y-4">
              <div className="relative w-full max-w-[440px] rounded-3xl overflow-hidden border border-slate-800 shadow-[0_25px_70px_rgba(0,0,0,0.85)] bg-[#05070A] group">
                {hasValidImage ? (
                  <>
                    <img
                      src={currentImage}
                      alt={`Slide ${activeIdx + 1}`}
                      onError={() => setImgErrors((prev) => ({ ...prev, [activeIdx]: true }))}
                      className="w-full h-auto block select-none"
                    />
                    <button
                      onClick={() => setLightboxOpen(true)}
                      className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-slate-950/85 border border-slate-700/80 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      title="تكبير الشريحة"
                    >
                      <Maximize2 size={16} />
                    </button>
                  </>
                ) : (
                  <SynthesizedTacticalCard
                    slide={currentSlide}
                    index={activeIdx}
                    total={totalSlides}
                    title={deckTitle}
                    category={deck.category}
                  />
                )}

                <button
                  onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                  disabled={activeIdx === 0}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                  aria-label="الشريحة السابقة"
                >
                  <ChevronRight size={20} />
                </button>

                <button
                  onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalSlides - 1))}
                  disabled={activeIdx === totalSlides - 1}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                  aria-label="الشريحة التالية"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>

              {/* شريط القفز الرقمي السريع */}
              <div className="w-full max-w-[440px] flex items-center justify-center gap-2 flex-wrap">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-9 min-w-[38px] px-2.5 rounded-xl font-mono text-xs font-black border transition-all ${
                      idx === activeIdx
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.35)]'
                        : idx < activeIdx
                        ? 'bg-slate-900/90 text-emerald-400 border-emerald-500/30 hover:border-emerald-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            {/* العمود الأيسر: الملف الهندسي المعمق */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-slate-900/75 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-400">
                    <Layers size={15} />
                    <span>الملف الهندسي المعمق — المرحلة {activeIdx + 1} من {totalSlides}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    استخدم الأسهم ◄ ► للتنقل
                  </span>
                </div>

                {currentSlide ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h2 className="text-2xl md:text-3xl font-black text-white leading-snug">
                        {(currentSlide.title || `المرحلة ${activeIdx + 1}`).replace(/\*/g, '')}
                      </h2>

                      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 text-sm text-slate-300 leading-relaxed">
                        {renderHighlightedText(currentSlide.text)}
                      </div>
                    </div>

                    {enriching && !deepDive ? (
                      <div className="space-y-4 animate-pulse pt-2">
                        <div className="h-24 bg-slate-950/80 rounded-2xl border border-slate-800" />
                        <div className="h-32 bg-slate-950/80 rounded-2xl border border-slate-800" />
                        <div className="h-28 bg-slate-950/80 rounded-2xl border border-slate-800" />
                      </div>
                    ) : deepDive ? (
                      <div className="space-y-5 pt-1">
                        {deepDive.deepExplanation && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs font-black text-cyan-400">
                              <Cpu size={14} />
                              <span>التحليل الهندسي المعمق (Architectural Breakdown)</span>
                            </div>
                            <p className="text-sm md:text-[15px] text-slate-200 leading-loose bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl">
                              {renderHighlightedText(deepDive.deepExplanation)}
                            </p>
                          </div>
                        )}

                        {deepDive.realWorldScenario && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs font-black text-emerald-400">
                              <Activity size={14} />
                              <span>الأثر الميداني والمقارنة العملية (Field Benchmark)</span>
                            </div>
                            <div className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed bg-emerald-950/20 border border-emerald-500/25 p-4 rounded-2xl">
                              {renderHighlightedText(deepDive.realWorldScenario)}
                            </div>
                          </div>
                        )}

                        {Array.isArray(deepDive.actionableSteps) && deepDive.actionableSteps.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="text-xs font-black text-white">
                              بروتوكول التنفيذ الفوري (Actionable Steps):
                            </div>
                            <div className="space-y-2">
                              {deepDive.actionableSteps.map((step, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-3 bg-slate-950/80 border border-slate-800/80 p-3.5 rounded-2xl"
                                >
                                  <span className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                                    {sIdx + 1}
                                  </span>
                                  <span className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                    {renderHighlightedText(step)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {deepDive.blueprintCode && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-xs font-black text-purple-300">
                                <Code2 size={14} />
                                <span>{deepDive.blueprintTitle || 'قالب التطبيق الجاهز'}</span>
                              </div>
                              <button
                                onClick={() => handleCopyCode(deepDive.blueprintCode, activeIdx)}
                                className="text-[11px] font-bold text-slate-300 hover:text-cyan-300 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors"
                              >
                                {copiedCodeIdx === activeIdx ? (
                                  <>
                                    <Check size={12} className="text-emerald-400" /> تم النسخ
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} /> نسخ القالب
                                  </>
                                )}
                              </button>
                            </div>
                            <pre
                              dir="ltr"
                              className="p-4 rounded-2xl bg-[#04070E] border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed whitespace-pre-wrap"
                            >
                              {deepDive.blueprintCode}
                            </pre>
                          </div>
                        )}

                        {deepDive.proPitfall && (
                          <div className="flex items-start gap-3 bg-amber-950/25 border border-amber-500/30 p-4 rounded-2xl">
                            <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <div className="text-xs font-black text-amber-300">
                                تحذير هندسي — خطأ شائع يجب تجنبه:
                              </div>
                              <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                                {renderHighlightedText(deepDive.proPitfall)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">
                    استعرض الشريحة البصرية المقابلة ثم انتقل للمرحلة التالية.
                  </p>
                )}

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                    disabled={activeIdx === 0}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1.5 transition-all"
                  >
                    <ChevronRight size={15} /> المرحلة السابقة
                  </button>

                  {activeIdx < totalSlides - 1 ? (
                    <button
                      onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalSlides - 1))}
                      className="px-5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-xs font-black text-cyan-300 flex items-center gap-1.5 transition-all"
                    >
                      المرحلة التالية ({activeIdx + 2}/{totalSlides}) <ChevronLeft size={15} />
                    </button>
                  ) : (
                    <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 size={15} /> اكتملت دراسة الملف الهندسي
                    </span>
                  )}
                </div>
              </div>

              {Array.isArray(deck.slides) && deck.slides.length > 1 && (
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-5 space-y-3">
                  <div className="text-xs font-black text-slate-400 px-1">
                    هيكل المخطط الكامل (اضغط للانتقال الفوري):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {deck.slides.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveIdx(idx)}
                        className={`text-right p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                          idx === activeIdx
                            ? 'bg-cyan-500/10 border-cyan-500/40 text-white'
                            : 'bg-slate-950/70 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-black px-2 py-0.5 rounded-md shrink-0 ${
                            idx === activeIdx
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-900 text-slate-500'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-bold line-clamp-1">
                          {(s.title || `المرحلة ${idx + 1}`).replace(/\*/g, '')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-l from-slate-900/90 to-[#060C18] border border-slate-800 rounded-3xl p-6 space-y-4">
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider block">
                  بروتوكول التنفيذ الميداني (NEXT ACTIONS)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Link
                    to={forgeTarget}
                    className="bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all"
                  >
                    <GraduationCap size={19} />
                    <span>التطبيق العملي في XERIV Forge</span>
                  </Link>

                  <Link
                    to={pulseTarget}
                    className="bg-slate-950 hover:bg-slate-900 border border-cyan-500/40 text-cyan-300 font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all"
                  >
                    <BookOpen size={18} />
                    <span>التحليل المعمق في XERIV Pulse</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {lightboxOpen && hasValidImage && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors"
            aria-label="إغلاق التكبير"
          >
            <X size={20} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveIdx((prev) => Math.max(prev - 1, 0));
            }}
            disabled={activeIdx === 0}
            className="absolute right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/90 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 hover:border-cyan-400 transition-all"
            aria-label="الشريحة السابقة"
          >
            <ChevronRight size={22} />
          </button>

          <img
            src={currentImage}
            alt={`Slide ${activeIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[85vw] rounded-2xl border border-slate-800 shadow-2xl select-none"
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveIdx((prev) => Math.min(prev + 1, totalSlides - 1));
            }}
            disabled={activeIdx === totalSlides - 1}
            className="absolute left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/90 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 hover:border-cyan-400 transition-all"
            aria-label="الشريحة التالية"
          >
            <ChevronLeft size={22} />
          </button>
        </div>
      )}
    </div>
  );
};

export default DeckDetails;