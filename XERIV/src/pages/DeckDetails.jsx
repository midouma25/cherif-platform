import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  GraduationCap,
  BookOpen,
  Share2,
  CheckCircle2,
  Circle,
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
  Sparkles,
  AlertTriangle,
  Activity,
  Code2,
  RefreshCw,
  Download,
  Lightbulb,
  Wrench,
  ShieldCheck,
  Award,
  Target,
  HelpCircle,
  Eye,
  Compass,
  Image as ImageIcon
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/api\/?$/, '');

const getAuthHeaders = () => {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || localStorage.getItem('xeriv_token') || ''
      : '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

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

const renderHighlightedText = (text, isLight = false) => {
  if (!text || typeof text !== 'string') return null;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className={isLight ? 'text-slate-900 font-black' : 'text-white font-black'}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span
          key={idx}
          className={`inline-block font-black border px-2 py-0.5 rounded-md mx-0.5 ${
            isLight
              ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
              : 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30'
          }`}
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const isLikelyCodeAsset = (asset) => {
  if (!asset) return false;
  const type = String(asset.assetType || '').toUpperCase();
  const lang = String(asset.language || '').toLowerCase();
  if (type === 'CODE') return true;
  if (
    [
      'javascript',
      'js',
      'ts',
      'typescript',
      'python',
      'py',
      'bash',
      'sh',
      'json',
      'yaml',
      'sql',
      'html',
      'css',
      'dockerfile'
    ].includes(lang)
  ) {
    return true;
  }
  return false;
};

const SynthesizedTacticalCard = ({ slide, index, total, title, category }) => {
  const cleanSlideTitle = (slide?.title || `المرحلة التنفيذية ${index + 1}`).replace(/\*/g, '');
  const slideNumber = String(index + 1).padStart(2, '0');
  const totalNumber = String(total).padStart(2, '0');

  return (
    <div className="relative w-full aspect-[4/5] bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-7 flex flex-col justify-between overflow-hidden select-none font-['Readex_Pro',sans-serif]">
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
          <span
            className="text-[11px] font-mono tracking-widest text-cyan-400 uppercase font-bold"
            dir="ltr"
          >
            XERIV // ACADEMY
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
          <span>{category || 'وحدة تطبيقية'}</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-white leading-snug tracking-tight">
          {cleanSlideTitle}
        </h3>

        <div className="w-14 h-1 bg-gradient-to-l from-cyan-400 to-emerald-400 rounded-full" />

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
          {renderHighlightedText(slide?.text || '', false)}
        </p>
      </div>

      <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span className="truncate max-w-[220px]">{title}</span>
        <span className="text-cyan-400/80 font-bold" dir="ltr">
          XERIV.SYS
        </span>
      </div>
    </div>
  );
};

const DeckDetails = () => {
  const { slug, id } = useParams();
  const deckParam = id || slug;

  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState('focus'); // 'focus' | 'grid'
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [imgErrors, setImgErrors] = useState({});
  const [lightboxSrc, setLightboxSrc] = useState('');

  // حالات التفاعل والتقدم الخاصة بالكورس التطبيقي
  const [completedModules, setCompletedModules] = useState([]);
  const [completedSteps, setCompletedSteps] = useState({});
  const [revealedQuizzes, setRevealedQuizzes] = useState({});
  const [showZeroRoadmap, setShowZeroRoadmap] = useState(true);

  const autoEnrichedIdsRef = useRef(new Set());

  const markImageError = useCallback((url) => {
    if (!url) return;
    setImgErrors((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const course = useMemo(() => {
    if (!deck) return null;
    if (deck.course && Array.isArray(deck.course.modules) && deck.course.modules.length > 0) {
      return deck.course;
    }
    if (deck.blueprint && Array.isArray(deck.blueprint.modules) && deck.blueprint.modules.length > 0) {
      return deck.blueprint;
    }
    return null;
  }, [deck]);

  const hasCourse = Boolean(course);
  const courseModules = useMemo(() => (hasCourse ? course.modules : []), [hasCourse, course]);

  const progressStorageKey = useMemo(() => {
    const uid = deck?._id || deckParam;
    return uid ? `xeriv_course_progress_${uid}` : null;
  }, [deck, deckParam]);

  // تحميل تقدم الطالب المحفوظ محلياً
  useEffect(() => {
    if (!progressStorageKey) return;
    try {
      const raw = localStorage.getItem(progressStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedModules)) setCompletedModules(parsed.completedModules);
        if (parsed.completedSteps && typeof parsed.completedSteps === 'object') {
          setCompletedSteps(parsed.completedSteps);
        }
      } else {
        setCompletedModules([]);
        setCompletedSteps({});
      }
    } catch {
      setCompletedModules([]);
      setCompletedSteps({});
    }
  }, [progressStorageKey]);

  const saveProgress = useCallback(
    (nextModules, nextSteps) => {
      if (!progressStorageKey) return;
      try {
        localStorage.setItem(
          progressStorageKey,
          JSON.stringify({
            completedModules: nextModules,
            completedSteps: nextSteps,
            updatedAt: new Date().toISOString()
          })
        );
      } catch {}
    },
    [progressStorageKey]
  );

  const toggleModuleComplete = (modIdx) => {
    setCompletedModules((prev) => {
      const exists = prev.includes(modIdx);
      const next = exists ? prev.filter((i) => i !== modIdx) : [...prev, modIdx];
      saveProgress(next, completedSteps);
      if (!exists && modIdx < courseModules.length - 1) {
        setActiveIdx(modIdx + 1);
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }
      return next;
    });
  };

  const toggleStepComplete = (modIdx, stepIdx) => {
    setCompletedSteps((prev) => {
      const currentList = Array.isArray(prev[modIdx]) ? prev[modIdx] : [];
      const exists = currentList.includes(stepIdx);
      const nextList = exists
        ? currentList.filter((i) => i !== stepIdx)
        : [...currentList, stepIdx];
      const nextState = { ...prev, [modIdx]: nextList };
      saveProgress(completedModules, nextState);
      return nextState;
    });
  };

  const triggerDeepEnrichment = useCallback(async (targetId, force = false) => {
    if (!targetId) return;
    setEnriching(true);
    setEnrichError('');
    try {
      const encodedId = encodeURIComponent(targetId);
      let res = await fetch(`${API_BASE}/api/content/decks/${encodedId}/enrich`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ force })
      });

      if (res.status === 404) {
        res = await fetch(`${API_BASE}/api/decks/${encodedId}/enrich`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ force })
        });
      }

      if (!res.ok) {
        if (res.status === 404) {
          setEnrichError('مسار التعميق غير مفعّل بعد على السيرفر — أعد تشغيل الباك-إند على المنفذ 5001.');
        } else {
          setEnrichError('تعذر توليد التحليل العميق حالياً؛ يتم عرض الملخص الأساسي.');
        }
        return;
      }

      const data = await res.json();
      if (data?.success && data?.data) {
        setDeck(data.data);
      }
    } catch {
      setEnrichError('تعذر توليد التحليل العميق حالياً؛ يتم عرض الملخص الأساسي.');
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
    setLightboxSrc('');
    setEnrichError('');
    setRevealedQuizzes({});

    const loadDeckData = async () => {
      try {
        const encodedParam = encodeURIComponent(deckParam);
        let res = await fetch(`${API_BASE}/api/content/decks/${encodedParam}`, {
          signal: controller.signal
        });

        if (res.status === 404) {
          res = await fetch(`${API_BASE}/api/decks/${encodedParam}`, {
            signal: controller.signal
          });
        }

        const data = await res.json();
        if (res.ok && data?.success && data?.data) {
          const loadedDeck = data.data;
          setDeck(loadedDeck);

          const hasEmbeddedCourse = Boolean(
            (loadedDeck.course &&
              Array.isArray(loadedDeck.course.modules) &&
              loadedDeck.course.modules.length > 0) ||
              (loadedDeck.blueprint &&
                Array.isArray(loadedDeck.blueprint.modules) &&
                loadedDeck.blueprint.modules.length > 0)
          );

          if (!hasEmbeddedCourse) {
            const resolvedId = String(loadedDeck._id || deckParam);
            const slidesArr = Array.isArray(loadedDeck.slides) ? loadedDeck.slides : [];
            const needsEnrichment =
              slidesArr.length > 0 &&
              !slidesArr.every((s) => s?.deepDive && s.deepDive.deepExplanation);

            if (needsEnrichment && !autoEnrichedIdsRef.current.has(resolvedId)) {
              autoEnrichedIdsRef.current.add(resolvedId);
              triggerDeepEnrichment(resolvedId, false);
            }
          }
        } else {
          setNotFound(true);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        console.error('❌ خطأ في تحميل الكورس أو الدليل:', err?.message || err);
        setNotFound(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDeckData();

    return () => controller.abort();
  }, [deckParam, triggerDeepEnrichment]);

  const totalItems = useMemo(() => {
    if (!deck) return 0;
    if (hasCourse) return courseModules.length;
    const imgCount = Array.isArray(deck.images) ? deck.images.length : 0;
    const slideCount = Array.isArray(deck.slides) ? deck.slides.length : 0;
    return Math.max(imgCount, slideCount);
  }, [deck, hasCourse, courseModules]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(0, totalItems - 1));

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!totalItems) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (e.key === 'Escape' && lightboxSrc) {
        setLightboxSrc('');
        return;
      }
      if (viewMode !== 'focus' && !lightboxSrc) return;

      if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalItems, viewMode, lightboxSrc]);

  const handleCopySnippet = (text, key) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleDownloadAsset = (asset, modIndex) => {
    if (!asset?.content) return;
    const fallbackExt = isLikelyCodeAsset(asset) ? 'txt' : 'md';
    const filename = asset.filename || `xeriv-module-${modIndex + 1}.${fallbackExt}`;
    const blob = new Blob([asset.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen pt-28 pb-20 px-4 sm:px-8 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
          isLight ? 'bg-[#F4F6FA]' : 'bg-[#030712]'
        }`}
        dir="rtl"
      >
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className={`h-10 w-64 rounded-xl ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`} />
          <div
            className={`h-36 w-full rounded-3xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'
            }`}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div
              className={`lg:col-span-4 h-[520px] rounded-3xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            />
            <div
              className={`lg:col-span-8 h-[520px] rounded-3xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !deck || totalItems === 0) {
    return (
      <div
        className={`min-h-screen pt-32 px-6 text-center space-y-5 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
          isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#030712] text-slate-100'
        }`}
        dir="rtl"
      >
        <AlertCircle size={46} className="mx-auto text-rose-500" />
        <h2 className={`text-2xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
          هذا الكورس أو الدليل غير موجود أو تم حذفه
        </h2>
        <p className={`text-sm max-w-md mx-auto ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          تأكد من صحة الرابط أو ارجع إلى مكتبة الكورسات والأدلة التطبيقية لتصفح أحدث المسارات المنشورة.
        </p>
        <Link
          to="/decks"
          className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3 rounded-xl text-sm transition-all shadow-md"
        >
          <ArrowRight size={16} /> العودة إلى المكتبة التطبيقية
        </Link>
      </div>
    );
  }

  const deckTitle =
    (hasCourse ? course.hero?.title : null) ||
    deck.title ||
    deck.articleTitle ||
    deck.topic ||
    'كورس تطبيقي متدرج';

  const deckExcerpt =
    (hasCourse ? course.hero?.subtitle : null) ||
    deck.excerpt ||
    deck.articleExcerpt ||
    deck.caption ||
    '';

  const deckCoverImage = resolveMediaUrl(
    deck.coverImage || course?.hero?.coverImage || ''
  );
  const hasValidCoverImage = Boolean(deckCoverImage) && !imgErrors[deckCoverImage];

  const triggerKeyword =
    deck.triggerKeyword || course?.hero?.keyword || course?.keyword || '';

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

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyFullBrief = () => {
    if (hasCourse) {
      const lines = [
        `# ${deckTitle.replace(/\*/g, '')}`,
        deckExcerpt ? `> ${deckExcerpt.replace(/\*/g, '')}` : '',
        course.hero?.targetOutcome ? `**المخرج النهائي:** ${course.hero.targetOutcome}` : '',
        '',
        ...courseModules.map((m, i) => {
          const stepsText = (m.stepByStepExecution || [])
            .map(
              (st, k) =>
                `  ${k + 1}. **${st.title}**: ${st.instruction} (النتيجة: ${st.expectedResult || ''})`
            )
            .join('\n');
          return [
            `## الوحدة ${i + 1}: ${m.title}`,
            `**الهدف:** ${m.goal}`,
            `**الشرح من الصفر:** ${m.zeroToHeroConcept?.simpleExplanation || ''}`,
            stepsText ? `**خطوات التنفيذ:**\n${stepsText}` : '',
            m.practicalAsset?.content
              ? `**${m.practicalAsset.filename || m.practicalAsset.title}:**\n\`\`\`${m.practicalAsset.language || ''}\n${m.practicalAsset.content}\n\`\`\``
              : '',
            m.masteryPitfall?.commonMistake
              ? `**تنبيه المحترفين:** ${m.masteryPitfall.commonMistake} -> ${m.masteryPitfall.proSolution || ''}`
              : ''
          ]
            .filter(Boolean)
            .join('\n\n');
        }),
        '',
        `الرابط: ${window.location.href}`
      ].filter(Boolean);

      navigator.clipboard.writeText(lines.join('\n'));
    } else {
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
          if (Array.isArray(dd?.actionableSteps) && dd.actionableSteps.length > 0) {
            block.push(
              `**خطوات التنفيذ:**\n${dd.actionableSteps
                .map((st, k) => `  ${k + 1}. ${String(st).replace(/\*/g, '')}`)
                .join('\n')}`
            );
          }
          if (dd?.blueprintCode) {
            block.push(
              `**${dd.blueprintTitle || 'قالب التطبيق'}:**\n\`\`\`\n${dd.blueprintCode}\n\`\`\``
            );
          }
          return block.join('\n');
        }),
        '',
        `الرابط: ${window.location.href}`
      ].filter(Boolean);

      navigator.clipboard.writeText(lines.join('\n'));
    }

    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  // =========================================================================
  // مسار العرض 1: الكورس التطبيقي المتدرج (Zero-to-Hero Interactive Course)
  // =========================================================================
  if (hasCourse) {
    const activeModule = courseModules[safeActiveIdx] || courseModules[0];
    const progressPercent = Math.round((completedModules.length / courseModules.length) * 100);
    const isAllCompleted = completedModules.length === courseModules.length;
    const isCurrentModuleDone = completedModules.includes(safeActiveIdx);

    const linkedSlideIdx = activeModule?.sourceSlideNumber
      ? Math.max(0, Number(activeModule.sourceSlideNumber) - 1)
      : safeActiveIdx;
    const linkedSlide = deck.slides?.[linkedSlideIdx] || deck.slides?.[safeActiveIdx] || null;
    const linkedImage = resolveMediaUrl(
      deck.images?.[linkedSlideIdx] || deck.images?.[safeActiveIdx] || deckCoverImage || ''
    );
    const hasLinkedImage = Boolean(linkedImage) && !imgErrors[linkedImage];

    const assetIsCode = isLikelyCodeAsset(activeModule?.practicalAsset);

    return (
      <div
        className={`min-h-screen pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 selection:bg-cyan-500/30 ${
          isLight
            ? 'bg-[#F4F6FA] text-slate-800 selection:text-cyan-900'
            : 'bg-[#030712] text-slate-100 selection:text-cyan-200'
        }`}
        dir="rtl"
      >
        <div
          className={`pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[950px] h-[360px] blur-[140px] rounded-full ${
            isLight ? 'bg-emerald-500/8' : 'bg-emerald-500/5'
          }`}
        />

        <div className="max-w-7xl mx-auto space-y-8 relative z-10">
          {/* 1. شريط التنقل العلوي */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${
              isLight ? 'border-slate-200/90' : 'border-slate-800/80'
            }`}
          >
            <Link
              to="/decks"
              className={`text-xs font-bold flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'text-slate-600 hover:text-emerald-700'
                  : 'text-slate-400 hover:text-emerald-400'
              }`}
            >
              <ArrowRight size={15} /> العودة إلى مكتبة الكورسات والأدلة
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`border p-1 rounded-xl flex items-center gap-1 ${
                  isLight
                    ? 'bg-white border-slate-200 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <button
                  onClick={() => setViewMode('focus')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'focus'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap size={14} /> قاعة التطبيق
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid size={13} /> خريطة المنهج ({courseModules.length})
                </button>
              </div>

              <button
                onClick={handleCopyFullBrief}
                className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-200 hover:border-emerald-400 text-slate-700 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
                }`}
              >
                {copiedBrief ? (
                  <Check size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                ) : (
                  <Copy size={14} />
                )}
                {copiedBrief ? 'تم نسخ الكورس كاملاً' : 'نسخ المنهج والأكواد'}
              </button>

              <button
                onClick={handleShareLink}
                className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-200 hover:border-cyan-400 text-slate-700 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/40 text-slate-200'
                }`}
              >
                {copiedLink ? (
                  <CheckCircle2
                    size={14}
                    className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                  />
                ) : (
                  <Share2 size={14} />
                )}
                {copiedLink ? 'تم النسخ' : 'مشاركة'}
              </button>
            </div>
          </div>

          {/* 2. بطاقة الترحيب وتحقيق الوعد (Hero & Promise Banner) */}
          <div
            className={`border rounded-3xl p-6 md:p-8 space-y-6 transition-colors ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                : 'bg-gradient-to-l from-slate-900/95 via-slate-900/75 to-[#060D19] border-slate-800/90 shadow-2xl'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-3.5 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                      isLight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    <Sparkles size={12} /> {course.courseModeLabel || 'مسار تطبيقي من الصفر'}
                  </span>
                  {triggerKeyword && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                        isLight
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      💬 كلمة التفعيل: "{triggerKeyword}"
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      isLight
                        ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                        : 'bg-slate-950 border-slate-800 text-cyan-400'
                    }`}
                  >
                    {course.hero?.difficulty || 'من الصفر المطلق إلى الاحتراف'}
                  </span>
                </div>

                <h1
                  className={`text-2xl sm:text-4xl font-black leading-tight tracking-tight ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {deckTitle.replace(/\*/g, '')}
                </h1>

                {deckExcerpt && (
                  <p
                    className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {deckExcerpt.replace(/\*/g, '')}
                  </p>
                )}

                {course.hero?.promiseBanner && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                      isLight
                        ? 'bg-cyan-50/80 border-cyan-200 text-cyan-950'
                        : 'bg-cyan-950/30 border-cyan-500/30 text-cyan-200'
                    }`}
                  >
                    🎯 {course.hero.promiseBanner}
                  </div>
                )}

                {course.hero?.targetOutcome && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                      isLight
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                    }`}
                  >
                    <Target
                      size={18}
                      className={`shrink-0 mt-0.5 ${
                        isLight ? 'text-emerald-600' : 'text-emerald-400'
                      }`}
                    />
                    <div>
                      <strong className={isLight ? 'text-emerald-800' : 'text-emerald-300'}>
                        المخرج النهائي الملموس الذي ستبنيه بيدك:{' '}
                      </strong>
                      <span>{course.hero.targetOutcome}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* بطاقة الغلاف والتقدم والإشراف */}
              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-4 w-full lg:w-[290px]">
                {hasValidCoverImage && (
                  <div
                    onClick={() => setLightboxSrc(deckCoverImage)}
                    className={`group relative rounded-2xl overflow-hidden border cursor-pointer shadow-lg aspect-video lg:aspect-[16/10] ${
                      isLight
                        ? 'border-slate-200 bg-slate-100'
                        : 'border-slate-800 bg-slate-950'
                    }`}
                  >
                    <img
                      src={deckCoverImage}
                      alt={deckTitle}
                      onError={() => markImageError(deckCoverImage)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end justify-between p-3">
                      <span className="text-[10px] font-bold text-slate-200 flex items-center gap-1">
                        <ImageIcon size={11} className="text-cyan-400" /> غلاف المسار
                      </span>
                      <span className="text-[10px] font-black text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded-md border border-slate-700/80 flex items-center gap-1">
                        <Maximize2 size={10} /> تكبير
                      </span>
                    </div>
                  </div>
                )}

                <div
                  className={`flex-1 border rounded-2xl p-5 space-y-4 ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200'
                      : 'bg-slate-950/95 border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-bold">إشراف وهندسة المسار</div>
                    <div
                      className={`text-sm font-black ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {deck.authorName || 'م. غربي محمد الشريف'}
                    </div>
                    <div
                      className={`text-[11px] font-bold ${
                        isLight ? 'text-emerald-700' : 'text-emerald-400'
                      }`}
                    >
                      {course.hero?.estimatedTime || `${courseModules.length} وحدات تطبيقية`}
                    </div>
                  </div>

                  <div
                    className={`pt-3 border-t space-y-2 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}
                      >
                        تقدمك في الكورس
                      </span>
                      <span
                        dir="ltr"
                        className={`font-mono font-black ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {completedModules.length}/{courseModules.length} ({progressPercent}%)
                      </span>
                    </div>
                    <div
                      className={`w-full h-2.5 rounded-full overflow-hidden ${
                        isLight ? 'bg-slate-200' : 'bg-slate-900'
                      }`}
                    >
                      <div
                        className="h-full bg-gradient-to-l from-emerald-400 to-cyan-400 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* شريط البداية من الصفر ومحطات الإتقان */}
            {(course.prerequisitesFromZero?.length > 0 || course.masteryMilestones?.length > 0) && (
              <div
                className={`pt-4 border-t ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setShowZeroRoadmap((v) => !v)}
                  className={`text-xs font-black flex items-center gap-2 mb-3 cursor-pointer ${
                    isLight
                      ? 'text-slate-700 hover:text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Compass size={15} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  <span>
                    {showZeroRoadmap
                      ? 'إخفاء متطلبات البداية من الصفر ومخرجات الإتقان ▲'
                      : 'عرض متطلبات البداية من الصفر ومخرجات الإتقان ▼'}
                  </span>
                </button>

                {showZeroRoadmap && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.prerequisitesFromZero?.length > 0 && (
                      <div
                        className={`border rounded-2xl p-4 space-y-2 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/70 border-slate-800/90'
                        }`}
                      >
                        <div
                          className={`text-xs font-black ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          🟢 نقطة الانطلاق (بدون خبرة مسبقة):
                        </div>
                        <ul
                          className={`space-y-1.5 text-xs ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          {course.prerequisitesFromZero.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span
                                className={`font-bold ${
                                  isLight ? 'text-cyan-600' : 'text-cyan-400'
                                }`}
                              >
                                •
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {course.masteryMilestones?.length > 0 && (
                      <div
                        className={`border rounded-2xl p-4 space-y-2 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/70 border-slate-800/90'
                        }`}
                      >
                        <div
                          className={`text-xs font-black ${
                            isLight ? 'text-emerald-700' : 'text-emerald-400'
                          }`}
                        >
                          🏆 ما ستتقنه وتمتلكه بنهاية الكورس:
                        </div>
                        <ul
                          className={`space-y-1.5 text-xs ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          {course.masteryMilestones.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2
                                size={14}
                                className={`shrink-0 mt-0.5 ${
                                  isLight ? 'text-emerald-600' : 'text-emerald-400'
                                }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. عرض الخريطة الكاملة أو قاعة التطبيق */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courseModules.map((mod, idx) => {
                const isDone = completedModules.includes(idx);
                return (
                  <div
                    key={mod.moduleNumber || idx}
                    onClick={() => {
                      setActiveIdx(idx);
                      setViewMode('focus');
                    }}
                    className={`cursor-pointer rounded-3xl p-6 border transition-all flex flex-col justify-between space-y-4 hover:-translate-y-1 ${
                      isDone
                        ? isLight
                          ? 'bg-emerald-50/70 border-emerald-300 shadow-[0_8px_24px_rgba(16,185,129,0.08)]'
                          : 'bg-emerald-950/20 border-emerald-500/40 shadow-xl'
                        : isLight
                        ? 'bg-white border-slate-200 hover:border-cyan-400 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/50 shadow-xl'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-black px-2.5 py-1 rounded-lg border ${
                            isLight
                              ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                              : 'bg-slate-950 border-slate-800 text-cyan-400'
                          }`}
                        >
                          الوحدة {String(mod.moduleNumber || idx + 1).padStart(2, '0')}
                        </span>
                        {isDone ? (
                          <span
                            className={`text-[11px] font-black flex items-center gap-1 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 size={14} /> مكتملة
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">
                            {mod.duration || '20 دقيقة'}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-lg font-black leading-snug ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {mod.title}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {mod.goal}
                      </p>

                      {mod.deliverableSummary && (
                        <div
                          className={`p-3 rounded-xl border text-[11px] ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 text-emerald-800'
                              : 'bg-slate-950/80 border-slate-800/80 text-emerald-300'
                          }`}
                        >
                          <strong>المخرج العملي:</strong> {mod.deliverableSummary}
                        </div>
                      )}
                    </div>

                    <div
                      className={`pt-3 border-t flex items-center justify-between text-xs font-bold ${
                        isLight ? 'border-slate-200' : 'border-slate-800/80'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] ${
                          isLight ? 'text-purple-700' : 'text-purple-300'
                        }`}
                      >
                        {mod.practicalAsset?.assetType || 'PRACTICAL'}
                      </span>
                      <span className={isLight ? 'text-cyan-700' : 'text-cyan-400'}>
                        ابدأ الوحدة ◄
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* العمود الأيمن: فهرس وحدات الكورس + الشريحة المرجعية */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <div
                  className={`border rounded-3xl p-4 space-y-3 ${
                    isLight
                      ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/85 border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex items-center justify-between px-2 pt-1">
                    <span
                      className={`text-xs font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <Layers
                        size={15}
                        className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                      />
                      فهرس الوحدات التطبيقية
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[11px] font-mono ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {safeActiveIdx + 1} / {courseModules.length}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pl-1 custom-scrollbar">
                    {courseModules.map((mod, idx) => {
                      const isActive = idx === safeActiveIdx;
                      const isDone = completedModules.includes(idx);
                      return (
                        <button
                          key={mod.moduleNumber || idx}
                          onClick={() => setActiveIdx(idx)}
                          className={`w-full text-right p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                            isActive
                              ? isLight
                                ? 'bg-emerald-50/90 border-emerald-400 text-slate-900 shadow-xs'
                                : 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-md'
                              : isDone
                              ? isLight
                                ? 'bg-slate-50 border-emerald-200 text-slate-700 hover:border-emerald-300'
                                : 'bg-slate-950/60 border-emerald-500/25 text-slate-300 hover:border-emerald-500/40'
                              : isLight
                              ? 'bg-slate-50/60 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                              : 'bg-slate-950/80 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2
                                size={17}
                                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                              />
                            ) : (
                              <Circle
                                size={17}
                                className={
                                  isActive
                                    ? isLight
                                      ? 'text-emerald-600'
                                      : 'text-emerald-400'
                                    : isLight
                                    ? 'text-slate-400'
                                    : 'text-slate-600'
                                }
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-mono font-bold ${
                                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                                }`}
                              >
                                الوحدة 0{mod.moduleNumber || idx + 1}
                              </span>
                              {mod.duration && (
                                <span className="text-[10px] text-slate-500">{mod.duration}</span>
                              )}
                            </div>
                            <div className="text-xs font-black leading-snug mt-0.5 line-clamp-2">
                              {mod.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* الشريحة البصرية المرجعية من المنشور */}
                {(hasLinkedImage || linkedSlide) && (
                  <div
                    className={`border rounded-3xl overflow-hidden ${
                      isLight
                        ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-slate-900/70 border-slate-800 shadow-xl'
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 border-b flex items-center justify-between text-[11px] font-bold ${
                        isLight
                          ? 'border-slate-200 bg-slate-50/80 text-slate-600'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      <span>الشريحة المرجعية من المنشور</span>
                      {hasLinkedImage && (
                        <button
                          onClick={() => setLightboxSrc(linkedImage)}
                          className={`hover:underline flex items-center gap-1 cursor-pointer ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          <Maximize2 size={12} /> تكبير
                        </button>
                      )}
                    </div>
                    {hasLinkedImage ? (
                      <img
                        src={linkedImage}
                        alt={activeModule.title}
                        onError={() => markImageError(linkedImage)}
                        onClick={() => setLightboxSrc(linkedImage)}
                        className="w-full h-auto block cursor-zoom-in"
                      />
                    ) : (
                      <SynthesizedTacticalCard
                        slide={linkedSlide}
                        index={linkedSlideIdx}
                        total={Math.max(deck.slides?.length || 1, courseModules.length)}
                        title={deckTitle}
                        category={course.courseModeLabel}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* العمود الأيسر: مساحة التعلم والتطبيق للوحدة النشطة */}
              <div className="lg:col-span-8 space-y-6">
                <div
                  className={`border rounded-3xl p-6 md:p-8 space-y-7 transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                      : 'bg-slate-900/85 border-slate-800 shadow-2xl'
                  }`}
                >
                  {/* رأس الوحدة */}
                  <div
                    className={`space-y-3 border-b pb-5 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-black border px-3 py-1 rounded-full ${
                          isLight
                            ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                            : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                        }`}
                      >
                        الوحدة 0{activeModule.moduleNumber || safeActiveIdx + 1} من{' '}
                        {courseModules.length}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {activeModule.duration || 'تطبيق عملي'}
                      </span>
                    </div>

                    <h2
                      className={`text-2xl md:text-3xl font-black leading-snug ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {activeModule.title}
                    </h2>

                    <div
                      className={`flex flex-wrap items-center gap-3 text-xs ${
                        isLight ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      <span
                        className={`border px-3 py-1.5 rounded-xl ${
                          isLight
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <strong className={isLight ? 'text-cyan-700' : 'text-cyan-400'}>
                          الهدف:
                        </strong>{' '}
                        {activeModule.goal}
                      </span>
                      {activeModule.deliverableSummary && (
                        <span
                          className={`border px-3 py-1.5 rounded-xl ${
                            isLight
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <strong className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                            المخرج:
                          </strong>{' '}
                          {activeModule.deliverableSummary}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* الطبقة 1: الشرح من الصفر المطلق */}
                  {activeModule.zeroToHeroConcept && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        <Lightbulb size={17} />
                        <span>1. الفهم من الصفر المطلق (Zero-to-Hero Concept)</span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-3.5 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/80 border-slate-800'
                        }`}
                      >
                        <p
                          className={`text-sm sm:text-[15px] leading-loose ${
                            isLight ? 'text-slate-700' : 'text-slate-200'
                          }`}
                        >
                          {renderHighlightedText(
                            activeModule.zeroToHeroConcept.simpleExplanation,
                            isLight
                          )}
                        </p>

                        {activeModule.zeroToHeroConcept.realWorldAnalogy && (
                          <div
                            className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                              isLight
                                ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                                : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                            }`}
                          >
                            <strong>💡 تشبيه واقعي يرسّخ الفكرة: </strong>
                            {activeModule.zeroToHeroConcept.realWorldAnalogy}
                          </div>
                        )}

                        {activeModule.zeroToHeroConcept.whyItMatters && (
                          <div
                            className={`text-xs ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            <strong className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                              لماذا هذه الخطوة أساسية؟{' '}
                            </strong>
                            {activeModule.zeroToHeroConcept.whyItMatters}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 2: التجهيز والأدوات */}
                  {activeModule.prerequisitesAndSetup && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-amber-700' : 'text-amber-400'
                        }`}
                      >
                        <Wrench size={16} />
                        <span>2. التجهيز والأدوات المطلوبة للبدء</span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-3 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/80 border-slate-800'
                        }`}
                      >
                        {Array.isArray(activeModule.prerequisitesAndSetup.toolsNeeded) &&
                          activeModule.prerequisitesAndSetup.toolsNeeded.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  isLight ? 'text-slate-600' : 'text-slate-400'
                                }`}
                              >
                                الأدوات:
                              </span>
                              {activeModule.prerequisitesAndSetup.toolsNeeded.map((tool, tIdx) => (
                                <span
                                  key={tIdx}
                                  className={`text-xs font-bold border px-2.5 py-1 rounded-lg ${
                                    isLight
                                      ? 'bg-white border-slate-200 text-slate-800'
                                      : 'bg-slate-900 border-slate-700 text-slate-200'
                                  }`}
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          )}

                        {activeModule.prerequisitesAndSetup.setupCommandOrAction && (
                          <div className="space-y-1.5">
                            <div
                              className={`flex items-center justify-between text-[11px] ${
                                isLight ? 'text-slate-600' : 'text-slate-400'
                              }`}
                            >
                              <span>أمر التجهيز أو الإجراء التحضيري:</span>
                              <button
                                onClick={() =>
                                  handleCopySnippet(
                                    activeModule.prerequisitesAndSetup.setupCommandOrAction,
                                    `setup_${safeActiveIdx}`
                                  )
                                }
                                className={`hover:underline flex items-center gap-1 font-bold cursor-pointer ${
                                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                                }`}
                              >
                                {copiedKey === `setup_${safeActiveIdx}` ? (
                                  <>
                                    <Check size={12} /> تم النسخ
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} /> نسخ الأمر
                                  </>
                                )}
                              </button>
                            </div>
                            <pre
                              dir="ltr"
                              className="p-3 rounded-xl bg-[#050914] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap shadow-sm"
                            >
                              {activeModule.prerequisitesAndSetup.setupCommandOrAction}
                            </pre>
                          </div>
                        )}

                        {Array.isArray(activeModule.prerequisitesAndSetup.filesTouched) &&
                          activeModule.prerequisitesAndSetup.filesTouched.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[11px] text-slate-500">الملفات المستهدفة:</span>
                              {activeModule.prerequisitesAndSetup.filesTouched.map((f, fIdx) => (
                                <span
                                  key={fIdx}
                                  dir="ltr"
                                  className={`text-[11px] font-mono border px-2 py-0.5 rounded ${
                                    isLight
                                      ? 'bg-purple-50 border-purple-200 text-purple-800'
                                      : 'bg-purple-500/10 border-purple-500/30 text-purple-300'
                                  }`}
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 3: التنفيذ التفاعلي خطوة بخطوة */}
                  {Array.isArray(activeModule.stepByStepExecution) &&
                    activeModule.stepByStepExecution.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex items-center gap-2 text-sm font-black ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <Activity size={17} />
                            <span>
                              3. التنفيذ العملي خطوة بخطوة (اضغط على كل خطوة عند إنجازها)
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className={`text-[11px] font-mono ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {(completedSteps[safeActiveIdx] || []).length} /{' '}
                            {activeModule.stepByStepExecution.length}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {activeModule.stepByStepExecution.map((st, sIdx) => {
                            const stepDone = (completedSteps[safeActiveIdx] || []).includes(sIdx);
                            return (
                              <div
                                key={st.stepNumber || sIdx}
                                onClick={() => toggleStepComplete(safeActiveIdx, sIdx)}
                                className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                                  stepDone
                                    ? isLight
                                      ? 'bg-emerald-50/75 border-emerald-300'
                                      : 'bg-emerald-950/20 border-emerald-500/40'
                                    : isLight
                                    ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
                                    : 'bg-slate-950/85 border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <div className="mt-0.5 shrink-0">
                                  {stepDone ? (
                                    <CheckCircle2
                                      size={20}
                                      className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                                    />
                                  ) : (
                                    <span
                                      className={`w-6 h-6 rounded-lg border font-mono text-xs font-black flex items-center justify-center ${
                                        isLight
                                          ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                                          : 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                                      }`}
                                    >
                                      {st.stepNumber || sIdx + 1}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1.5 flex-1">
                                  <div
                                    className={`text-sm font-black ${
                                      stepDone
                                        ? isLight
                                          ? 'text-emerald-800 line-through opacity-80'
                                          : 'text-emerald-300 line-through opacity-80'
                                        : isLight
                                        ? 'text-slate-900'
                                        : 'text-white'
                                    }`}
                                  >
                                    {st.title}
                                  </div>
                                  <p
                                    className={`text-xs sm:text-sm leading-relaxed ${
                                      isLight ? 'text-slate-700' : 'text-slate-300'
                                    }`}
                                  >
                                    {renderHighlightedText(st.instruction, isLight)}
                                  </p>
                                  {st.expectedResult && (
                                    <div
                                      className={`text-[11px] border px-3 py-1.5 rounded-lg inline-block ${
                                        isLight
                                          ? 'text-cyan-900 bg-cyan-50 border-cyan-200'
                                          : 'text-cyan-300 bg-cyan-950/30 border-cyan-500/25'
                                      }`}
                                    >
                                      <strong>النتيجة المتوقعة:</strong> {st.expectedResult}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* الطبقة 4: الأصل التطبيقي الجاهز للنسخ والتحميل */}
                  {activeModule.practicalAsset?.content && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          className={`flex items-center gap-2 text-sm font-black ${
                            isLight ? 'text-purple-700' : 'text-purple-300'
                          }`}
                        >
                          <Code2 size={17} />
                          <span>
                            4. {activeModule.practicalAsset.title || 'الأصل التطبيقي الكامل'}
                          </span>
                          {activeModule.practicalAsset.filename && (
                            <span
                              dir="ltr"
                              className={`text-xs font-mono border px-2.5 py-0.5 rounded-lg ${
                                isLight
                                  ? 'bg-purple-50 border-purple-200 text-purple-800'
                                  : 'bg-purple-500/15 border-purple-500/30 text-purple-200'
                              }`}
                            >
                              {activeModule.practicalAsset.filename}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleDownloadAsset(activeModule.practicalAsset, safeActiveIdx)
                            }
                            className={`text-xs font-bold border px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                              isLight
                                ? 'text-slate-700 hover:text-slate-950 bg-slate-50 border-slate-200 hover:border-purple-400'
                                : 'text-slate-200 hover:text-white bg-slate-950 border-slate-700 hover:border-purple-500/50'
                            }`}
                          >
                            <Download size={13} /> تحميل الملف
                          </button>
                          <button
                            onClick={() =>
                              handleCopySnippet(
                                activeModule.practicalAsset.content,
                                `asset_${safeActiveIdx}`
                              )
                            }
                            className="text-xs font-black text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          >
                            {copiedKey === `asset_${safeActiveIdx}` ? (
                              <>
                                <Check size={13} /> تم النسخ!
                              </>
                            ) : (
                              <>
                                <Copy size={13} /> نسخ الكود / القالب
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <pre
                        dir={assetIsCode ? 'ltr' : 'auto'}
                        className="p-5 rounded-2xl bg-[#050914] border border-slate-800 text-xs sm:text-[13px] font-mono text-cyan-100 overflow-x-auto leading-relaxed whitespace-pre-wrap max-h-[460px] shadow-md"
                      >
                        {activeModule.practicalAsset.content}
                      </pre>

                      {Array.isArray(activeModule.practicalAsset.keyTakeaways) &&
                        activeModule.practicalAsset.keyTakeaways.length > 0 && (
                          <div
                            className={`border rounded-2xl p-4 space-y-1.5 ${
                              isLight
                                ? 'bg-slate-50 border-slate-200'
                                : 'bg-slate-950/70 border-slate-800/80'
                            }`}
                          >
                            <div
                              className={`text-xs font-black ${
                                isLight ? 'text-purple-700' : 'text-purple-300'
                              }`}
                            >
                              📌 نقاط هندسية مهمة في هذا الأصل:
                            </div>
                            <ul
                              className={`space-y-1 text-xs ${
                                isLight ? 'text-slate-700' : 'text-slate-300'
                              }`}
                            >
                              {activeModule.practicalAsset.keyTakeaways.map((kt, kIdx) => (
                                <li key={kIdx} className="flex items-start gap-2">
                                  <span
                                    className={`font-bold ${
                                      isLight ? 'text-purple-600' : 'text-purple-400'
                                    }`}
                                  >
                                    •
                                  </span>
                                  <span>{kt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}

                  {/* الطبقة 5: اختبار التحقق الميداني وسؤال الفهم التفاعلي */}
                  {activeModule.verificationTest && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-cyan-700' : 'text-cyan-300'
                        }`}
                      >
                        <ShieldCheck size={17} />
                        <span>
                          5. {activeModule.verificationTest.title || 'اختبار التحقق الميداني'}
                        </span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-4 ${
                          isLight
                            ? 'bg-cyan-50/50 border-cyan-200'
                            : 'bg-cyan-950/20 border-cyan-500/30'
                        }`}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div
                            className={`border p-3.5 rounded-xl space-y-1 ${
                              isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-950/80 border-slate-800'
                            }`}
                          >
                            <div
                              className={`font-black ${
                                isLight ? 'text-cyan-700' : 'text-cyan-400'
                              }`}
                            >
                              كيف تختبر عملك الآن؟
                            </div>
                            <p
                              className={`leading-relaxed ${
                                isLight ? 'text-slate-700' : 'text-slate-200'
                              }`}
                            >
                              {activeModule.verificationTest.howToTest}
                            </p>
                          </div>
                          <div
                            className={`border p-3.5 rounded-xl space-y-1 ${
                              isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-950/80 border-slate-800'
                            }`}
                          >
                            <div
                              className={`font-black ${
                                isLight ? 'text-emerald-700' : 'text-emerald-400'
                              }`}
                            >
                              المخرج الصحيح المتوقع:
                            </div>
                            <p
                              className={`leading-relaxed ${
                                isLight ? 'text-slate-700' : 'text-slate-200'
                              }`}
                            >
                              {activeModule.verificationTest.expectedOutput}
                            </p>
                          </div>
                        </div>

                        {activeModule.verificationTest.quickQuizQuestion && (
                          <div
                            className={`pt-3 border-t space-y-2.5 ${
                              isLight ? 'border-cyan-200' : 'border-cyan-500/20'
                            }`}
                          >
                            <div
                              className={`flex items-start gap-2 text-xs sm:text-sm font-bold ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              <HelpCircle
                                size={17}
                                className={`shrink-0 mt-0.5 ${
                                  isLight ? 'text-amber-600' : 'text-amber-400'
                                }`}
                              />
                              <span>
                                سؤال تثبيت المعلومة:{' '}
                                {activeModule.verificationTest.quickQuizQuestion}
                              </span>
                            </div>

                            {revealedQuizzes[safeActiveIdx] ? (
                              <div
                                className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
                                  isLight
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                    : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                                }`}
                              >
                                <strong>✅ الإجابة النموذجية: </strong>
                                {activeModule.verificationTest.quickQuizAnswer}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedQuizzes((prev) => ({
                                    ...prev,
                                    [safeActiveIdx]: true
                                  }))
                                }
                                className={`text-xs font-black border px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                                  isLight
                                    ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-300'
                                    : 'text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/35'
                                }`}
                              >
                                <Eye size={14} /> إظهار الإجابة النموذجية
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 6: فخ المبتدئين وحل المحترفين */}
                  {activeModule.masteryPitfall && (
                    <div
                      className={`border rounded-2xl p-5 flex items-start gap-3.5 ${
                        isLight
                          ? 'bg-amber-50/75 border-amber-200'
                          : 'bg-amber-950/20 border-amber-500/30'
                      }`}
                    >
                      <AlertTriangle
                        size={20}
                        className={`shrink-0 mt-0.5 ${
                          isLight ? 'text-amber-600' : 'text-amber-400'
                        }`}
                      />
                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <div
                          className={`font-black ${
                            isLight ? 'text-amber-900' : 'text-amber-300'
                          }`}
                        >
                          ⚠️ فخ شائع يقع فيه المبتدئون: {activeModule.masteryPitfall.commonMistake}
                        </div>
                        {activeModule.masteryPitfall.whyItHappens && (
                          <p
                            className={isLight ? 'text-amber-900/85' : 'text-amber-100/80'}
                          >
                            <strong>لماذا يحدث؟ </strong>
                            {activeModule.masteryPitfall.whyItHappens}
                          </p>
                        )}
                        {activeModule.masteryPitfall.proSolution && (
                          <p
                            className={`font-bold ${
                              isLight ? 'text-emerald-800' : 'text-emerald-300'
                            }`}
                          >
                            <strong>✅ حل المحترفين: </strong>
                            {activeModule.masteryPitfall.proSolution}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* شريط التنقل وإتمام الوحدة */}
                  <div
                    className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <button
                      onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                      disabled={safeActiveIdx === 0}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-bold disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <ChevronRight size={15} /> الوحدة السابقة
                    </button>

                    <button
                      onClick={() => toggleModuleComplete(safeActiveIdx)}
                      className={`px-6 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg cursor-pointer ${
                        isCurrentModuleDone
                          ? isLight
                            ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 shadow-emerald-500/5'
                            : 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                          : 'bg-gradient-to-l from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950'
                      }`}
                    >
                      <CheckCircle2 size={17} />
                      {isCurrentModuleDone
                        ? 'تم إتمام هذه الوحدة ✓ (اضغط للإلغاء)'
                        : safeActiveIdx < courseModules.length - 1
                        ? 'أتممت التطبيق — انتقل للوحدة التالية ◄'
                        : 'إتمام الوحدة الأخيرة والتخرج من المسار 🏆'}
                    </button>
                  </div>
                </div>

                {/* بطاقة التخرج والانتقال لمنظومة XERIV */}
                <div
                  className={`rounded-3xl p-6 md:p-7 border space-y-5 transition-all ${
                    isAllCompleted
                      ? isLight
                        ? 'bg-gradient-to-l from-emerald-50 via-white to-cyan-50/50 border-emerald-300 shadow-lg'
                        : 'bg-gradient-to-l from-emerald-950/50 via-slate-900 to-[#060C18] border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.15)]'
                      : isLight
                      ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-gradient-to-l from-slate-900/90 to-[#060C18] border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                        isLight
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                      }`}
                    >
                      <Award size={24} />
                    </div>
                    <div className="space-y-1">
                      <div
                        className={`text-xs font-black uppercase ${
                          isLight ? 'text-amber-700' : 'text-amber-400'
                        }`}
                      >
                        {isAllCompleted
                          ? '🎉 تهانينا! لقد أتممت جميع وحدات الكورس التطبيقي'
                          : 'الخطوة التالية بعد التطبيق العملي'}
                      </div>
                      <h3
                        className={`text-lg font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {course.finalGraduation?.headline ||
                          'واصل البناء والتوسع داخل منظومة XERIV'}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {course.finalGraduation?.summary ||
                          'يمكنك الآن توسيع مشروعك عبر مختبر XERIV Forge أو قراءة التحليلات المعمقة في XERIV Pulse.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <Link
                      to={forgeTarget}
                      className="bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all"
                    >
                      <GraduationCap size={19} />
                      <span>متابعة التطوير في XERIV Forge</span>
                    </Link>

                    <Link
                      to={pulseTarget}
                      className={`border font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all ${
                        isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-cyan-300 text-cyan-800'
                          : 'bg-slate-950 hover:bg-slate-900 border-cyan-500/40 text-cyan-300'
                      }`}
                    >
                      <BookOpen size={18} />
                      <span>استكشاف مقالات XERIV Pulse</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {lightboxSrc && (
          <div
            onClick={() => setLightboxSrc('')}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxSrc('')}
              className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
            <img
              src={resolveMediaUrl(lightboxSrc)}
              alt={activeModule.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[85vw] rounded-2xl border border-slate-800 shadow-2xl select-none"
            />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // مسار العرض 2: التوافق العكسي مع الأدلة البصرية السابقة (Legacy Decks)
  // =========================================================================
  const currentSlide = deck.slides?.[safeActiveIdx] || null;
  const deepDive = currentSlide?.deepDive || null;
  const currentImage = resolveMediaUrl(
    deck.images?.[safeActiveIdx] || (safeActiveIdx === 0 ? deckCoverImage : null) || ''
  );
  const hasValidImage = Boolean(currentImage) && !imgErrors[currentImage];

  return (
    <div
      className={`min-h-screen pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 selection:bg-cyan-500/30 ${
        isLight
          ? 'bg-[#F4F6FA] text-slate-800 selection:text-cyan-900'
          : 'bg-[#030712] text-slate-100 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      <div
        className={`pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[900px] h-[340px] blur-[130px] rounded-full ${
          isLight ? 'bg-cyan-500/8' : 'bg-cyan-500/5'
        }`}
      />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <Link
            to="/decks"
            className={`text-xs font-bold flex items-center gap-1.5 transition-colors ${
              isLight
                ? 'text-slate-600 hover:text-cyan-700'
                : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            <ArrowRight size={15} /> العودة إلى غرفة الأدلة البصرية
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`border p-1 rounded-xl flex items-center gap-1 ${
                isLight
                  ? 'bg-white border-slate-200 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <button
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'focus'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Crosshair size={13} /> غرفة القيادة
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid size={13} /> الخريطة الكاملة ({totalItems})
              </button>
            </div>

            <button
              onClick={() => triggerDeepEnrichment(deck._id || deckParam, true)}
              disabled={enriching}
              className={`border text-xs font-black px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer ${
                isLight
                  ? 'bg-cyan-50 border-cyan-200 hover:border-cyan-400 text-cyan-800'
                  : 'bg-slate-900/90 border-cyan-500/30 hover:border-cyan-400 text-cyan-300'
              }`}
            >
              <RefreshCw size={13} className={enriching ? 'animate-spin' : ''} />
              {enriching ? 'جاري التعميق...' : 'تعميق بالذكاء الاصطناعي'}
            </button>

            <button
              onClick={handleCopyFullBrief}
              className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-emerald-400 text-slate-700 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
              }`}
            >
              {copiedBrief ? (
                <Check size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
              ) : (
                <Copy size={14} />
              )}
              {copiedBrief ? 'تم نسخ الملف الكامل' : 'نسخ الملف الهندسي'}
            </button>

            <button
              onClick={handleShareLink}
              className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-cyan-400 text-slate-700 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/40 text-slate-200'
              }`}
            >
              {copiedLink ? (
                <CheckCircle2
                  size={14}
                  className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                />
              ) : (
                <Share2 size={14} />
              )}
              {copiedLink ? 'تم النسخ' : 'مشاركة'}
            </button>
          </div>
        </div>

        <div
          className={`border rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-colors ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
              : 'bg-gradient-to-l from-slate-900/90 via-slate-900/60 to-[#060B16] border-slate-800/90 shadow-2xl'
          }`}
        >
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <Terminal size={12} /> TACTICAL PLAYBOOK • {totalItems} PHASES
              </span>
              {deck.category && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    isLight
                      ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                      : 'bg-slate-950 border-slate-800 text-cyan-400'
                  }`}
                >
                  {deck.category}
                </span>
              )}
              {triggerKeyword && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    isLight
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  💬 "{triggerKeyword}"
                </span>
              )}
            </div>

            <h1
              className={`text-2xl sm:text-4xl font-black leading-tight tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {deckTitle.replace(/\*/g, '')}
            </h1>

            {deckExcerpt && (
              <p
                className={`text-sm leading-relaxed max-w-2xl ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {deckExcerpt.replace(/\*/g, '')}
              </p>
            )}
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[230px]">
            {hasValidCoverImage && (
              <div
                onClick={() => setLightboxSrc(deckCoverImage)}
                className={`group relative rounded-2xl overflow-hidden border cursor-pointer shadow-lg aspect-video ${
                  isLight
                    ? 'border-slate-200 bg-slate-100'
                    : 'border-slate-800 bg-slate-950'
                }`}
              >
                <img
                  src={deckCoverImage}
                  alt={deckTitle}
                  onError={() => markImageError(deckCoverImage)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end justify-between p-2.5">
                  <span className="text-[10px] font-bold text-slate-200">غلاف الدليل</span>
                  <span className="text-[10px] font-black text-cyan-300 flex items-center gap-1">
                    <Maximize2 size={10} /> تكبير
                  </span>
                </div>
              </div>
            )}

            <div
              className={`border rounded-2xl p-4 space-y-2.5 ${
                isLight
                  ? 'bg-slate-50/90 border-slate-200'
                  : 'bg-slate-950/90 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  نسبة الاستيعاب
                </span>
                <span
                  dir="ltr"
                  className={`font-mono font-black ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  {safeActiveIdx + 1}/{totalItems} (
                  {Math.round(((safeActiveIdx + 1) / totalItems) * 100)}%)
                </span>
              </div>
              <div
                className={`w-full h-2 rounded-full overflow-hidden ${
                  isLight ? 'bg-slate-200' : 'bg-slate-900'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-l from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${((safeActiveIdx + 1) / totalItems) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {enrichError && (
          <div
            className={`border rounded-2xl px-5 py-3 text-xs font-bold ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
            }`}
          >
            {enrichError}
          </div>
        )}

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: totalItems }).map((_, idx) => {
              const s = deck.slides?.[idx] || null;
              const img = resolveMediaUrl(deck.images?.[idx] || '');
              const validImg = Boolean(img) && !imgErrors[img];
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveIdx(idx);
                    setViewMode('focus');
                  }}
                  className={`cursor-pointer rounded-3xl overflow-hidden border transition-all flex flex-col justify-between hover:-translate-y-1 ${
                    idx === safeActiveIdx
                      ? isLight
                        ? 'bg-cyan-50/60 border-cyan-400 shadow-md'
                        : 'bg-cyan-950/20 border-cyan-500/50 shadow-xl'
                      : isLight
                      ? 'bg-white border-slate-200 hover:border-cyan-400 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/40 shadow-xl'
                  }`}
                >
                  {validImg ? (
                    <img
                      src={img}
                      alt={s?.title || `Slide ${idx + 1}`}
                      onError={() => markImageError(img)}
                      className="w-full h-auto block"
                    />
                  ) : (
                    <SynthesizedTacticalCard
                      slide={s}
                      index={idx}
                      total={totalItems}
                      title={deckTitle}
                      category={deck.category}
                    />
                  )}

                  <div
                    className={`p-4 border-t flex items-center justify-between text-xs ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <span
                      className={`font-black truncate max-w-[200px] ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {(s?.title || `المرحلة ${idx + 1}`).replace(/\*/g, '')}
                    </span>
                    <span className={`font-bold shrink-0 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
                      عرض التفاصيل ◄
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center space-y-4">
              <div
                className={`relative w-full max-w-[440px] rounded-3xl overflow-hidden border shadow-2xl ${
                  isLight
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-800 bg-[#05070A]'
                }`}
              >
                {hasValidImage ? (
                  <>
                    <img
                      src={currentImage}
                      alt={`Slide ${safeActiveIdx + 1}`}
                      onError={() => markImageError(currentImage)}
                      onClick={() => setLightboxSrc(currentImage)}
                      className="w-full h-auto block select-none cursor-zoom-in"
                    />
                    <button
                      onClick={() => setLightboxSrc(currentImage)}
                      className="absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border border-slate-700 text-[11px] font-bold text-cyan-300 flex items-center gap-1 hover:border-cyan-400 transition-colors cursor-pointer"
                    >
                      <Maximize2 size={12} /> تكبير
                    </button>
                  </>
                ) : (
                  <SynthesizedTacticalCard
                    slide={currentSlide}
                    index={safeActiveIdx}
                    total={totalItems}
                    title={deckTitle}
                    category={deck.category}
                  />
                )}

                <button
                  onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                  disabled={safeActiveIdx === 0}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>

                <button
                  onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                  disabled={safeActiveIdx === totalItems - 1}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div
                className={`border rounded-3xl p-6 md:p-8 space-y-6 transition-colors ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                    : 'bg-slate-900/75 border-slate-800 shadow-xl'
                }`}
              >
                {currentSlide && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-mono font-black border px-3 py-1 rounded-full ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                            : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30'
                        }`}
                      >
                        المرحلة {String(safeActiveIdx + 1).padStart(2, '0')} من{' '}
                        {String(totalItems).padStart(2, '0')}
                      </span>
                    </div>

                    <h2
                      className={`text-2xl md:text-3xl font-black leading-snug ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {(currentSlide.title || `المرحلة ${safeActiveIdx + 1}`).replace(/\*/g, '')}
                    </h2>

                    {currentSlide.text && (
                      <div
                        className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-slate-950/90 border-slate-800 text-slate-300'
                        }`}
                      >
                        {renderHighlightedText(currentSlide.text, isLight)}
                      </div>
                    )}

                    {deepDive?.deepExplanation && (
                      <div className="space-y-2">
                        <div
                          className={`text-xs font-black flex items-center gap-1.5 ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          <Lightbulb size={15} /> التحليل الهندسي المعمّق
                        </div>
                        <p
                          className={`text-sm leading-loose border p-4 rounded-2xl ${
                            isLight
                              ? 'text-slate-700 bg-slate-50/90 border-slate-200'
                              : 'text-slate-200 bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          {renderHighlightedText(deepDive.deepExplanation, isLight)}
                        </p>
                      </div>
                    )}

                    {deepDive?.realWorldScenario && (
                      <div
                        className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                          isLight
                            ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                            : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                        }`}
                      >
                        <strong>💡 سيناريو تطبيقي واقعي: </strong>
                        {renderHighlightedText(deepDive.realWorldScenario, isLight)}
                      </div>
                    )}

                    {Array.isArray(deepDive?.actionableSteps) &&
                      deepDive.actionableSteps.length > 0 && (
                        <div className="space-y-2.5">
                          <div
                            className={`text-xs font-black flex items-center gap-1.5 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <Activity size={15} /> خطوات التنفيذ العملية
                          </div>
                          <ul
                            className={`space-y-2 border rounded-2xl p-4 ${
                              isLight
                                ? 'bg-slate-50/90 border-slate-200'
                                : 'bg-slate-950/70 border-slate-800'
                            }`}
                          >
                            {deepDive.actionableSteps.map((st, k) => (
                              <li
                                key={k}
                                className={`flex items-start gap-2.5 text-xs sm:text-sm ${
                                  isLight ? 'text-slate-700' : 'text-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border font-mono text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                                    isLight
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                  }`}
                                >
                                  {k + 1}
                                </span>
                                <span>{renderHighlightedText(String(st), isLight)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {deepDive?.blueprintCode && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-black ${
                              isLight ? 'text-purple-700' : 'text-purple-300'
                            }`}
                          >
                            {deepDive.blueprintTitle || 'قالب التطبيق'}
                          </span>
                          <button
                            onClick={() =>
                              handleCopySnippet(deepDive.blueprintCode, `legacy_${safeActiveIdx}`)
                            }
                            className={`text-xs border px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold cursor-pointer ${
                              isLight
                                ? 'text-cyan-800 bg-cyan-50 border-cyan-200 hover:bg-cyan-100'
                                : 'text-cyan-300 bg-slate-950 border-slate-800'
                            }`}
                          >
                            {copiedKey === `legacy_${safeActiveIdx}` ? (
                              <>
                                <Check size={12} /> تم النسخ
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> نسخ
                              </>
                            )}
                          </button>
                        </div>
                        <pre
                          dir="ltr"
                          className="p-4 rounded-2xl bg-[#050914] border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto whitespace-pre-wrap shadow-md"
                        >
                          {deepDive.blueprintCode}
                        </pre>
                      </div>
                    )}

                    {deepDive?.proPitfall && (
                      <div
                        className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                          isLight
                            ? 'bg-amber-50/75 border-amber-200 text-amber-950'
                            : 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                        }`}
                      >
                        <AlertTriangle
                          size={18}
                          className={`shrink-0 mt-0.5 ${
                            isLight ? 'text-amber-600' : 'text-amber-400'
                          }`}
                        />
                        <span>{renderHighlightedText(deepDive.proPitfall, isLight)}</span>
                      </div>
                    )}
                  </>
                )}

                <div
                  className={`pt-4 border-t flex items-center justify-between gap-3 ${
                    isLight ? 'border-slate-200' : 'border-slate-800/80'
                  }`}
                >
                  <button
                    onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                    disabled={safeActiveIdx === 0}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ChevronRight size={15} /> الشريحة السابقة
                  </button>

                  <button
                    onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                    disabled={safeActiveIdx === totalItems - 1}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    الشريحة التالية <ChevronLeft size={15} />
                  </button>
                </div>
              </div>

              {/* روابط التوسع في منظومة XERIV */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Link
                  to={forgeTarget}
                  className="bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all"
                >
                  <GraduationCap size={19} />
                  <span>متابعة التطوير في XERIV Forge</span>
                </Link>

                <Link
                  to={pulseTarget}
                  className={`border font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all ${
                    isLight
                      ? 'bg-white hover:bg-slate-50 border-cyan-300 text-cyan-800 shadow-xs'
                      : 'bg-slate-950 hover:bg-slate-900 border-cyan-500/40 text-cyan-300'
                  }`}
                >
                  <BookOpen size={18} />
                  <span>استكشاف مقالات XERIV Pulse</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc('')}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxSrc('')}
            className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
          <img
            src={resolveMediaUrl(lightboxSrc)}
            alt={deckTitle}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[85vw] rounded-2xl border border-slate-800 shadow-2xl select-none"
          />
        </div>
      )}
    </div>
  );
};

export default DeckDetails;