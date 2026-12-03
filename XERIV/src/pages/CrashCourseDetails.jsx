import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Clock, Share2, GraduationCap, CheckCircle2, Circle,
  Loader2, Check, Layers, Terminal, Award, Zap, MonitorSmartphone,
  Target, LayoutList, FileText, ChevronLeft, ChevronRight, Trophy,
  Code2, Printer
} from 'lucide-react';
import RichArticleRenderer from '../components/RichArticleRenderer';

const CrashCourseDetails = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const [completedModules, setCompletedModules] = useState([]);
  const [viewMode, setViewMode] = useState('interactive');
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);

  const stageTopRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const savedProgress = localStorage.getItem(`xeriv_forge_progress_${id}`);
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        if (Array.isArray(parsed)) setCompletedModules(parsed);
      } catch {}
    }

    const savedUnit = Number(localStorage.getItem(`xeriv_forge_unit_${id}`) || 0);
    if (!Number.isNaN(savedUnit) && savedUnit >= 0) {
      setActiveUnitIndex(savedUnit);
    }

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setCourse(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching crash course:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const { learningUnits, conversionBridge } = useMemo(() => {
    if (!course) return { learningUnits: [], conversionBridge: null };

    const cb = course.courseBlueprint || {};
    const rawSections = Array.isArray(course.sections) ? course.sections : [];

    let bridge = cb.xerivConversionBridge || null;
    let filteredSections = [...rawSections];

    if (filteredSections.length > 2) {
      const lastSec = filteredSections[filteredSections.length - 1];
      const isBridgeSection =
        (bridge?.headline && lastSec.heading?.includes(bridge.headline.slice(0, 20))) ||
        lastSec.heading?.includes('Xeriv Systems') ||
        lastSec.heading?.includes('الانتقال إلى الأنظمة المؤسسية');

      if (isBridgeSection) {
        if (!bridge) {
          bridge = {
            headline: lastSec.heading,
            description: lastSec.body,
            ctaButtonText: 'استكشف أنظمة XERIV'
          };
        }
        filteredSections = filteredSections.slice(0, -1);
      }
    }

    const units = filteredSections.map((sec, idx) => {
      const hasCode = Boolean(
        (sec.codeSnippet && sec.codeSnippet.trim()) ||
        (sec.body && sec.body.includes('```'))
      );

      let badgeLabel = 'وحدة تطبيقية';
      if (idx === 0) badgeLabel = 'المعمارية ومصفوفة الأدوات';
      else if (idx === filteredSections.length - 1 && filteredSections.length > 2) {
        badgeLabel = 'اقتصاديات الوحدة والإطلاق';
      }

      return {
        ...sec,
        hasCode,
        badgeLabel
      };
    });

    return { learningUnits: units, conversionBridge: bridge };
  }, [course]);

  const safeActiveIndex = learningUnits.length > 0
    ? Math.min(activeUnitIndex, learningUnits.length - 1)
    : 0;

  const activeUnit = learningUnits[safeActiveIndex] || null;

  const toggleModuleComplete = (idx) => {
    setCompletedModules((prev) => {
      const updated = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      localStorage.setItem(`xeriv_forge_progress_${id}`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectUnit = (index) => {
    setActiveUnitIndex(index);
    localStorage.setItem(`xeriv_forge_unit_${id}`, String(index));
    if (stageTopRef.current) {
      const y = stageTopRef.current.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleCompleteAndNext = () => {
    setCompletedModules((prev) => {
      const updated = prev.includes(safeActiveIndex) ? prev : [...prev, safeActiveIndex];
      localStorage.setItem(`xeriv_forge_progress_${id}`, JSON.stringify(updated));
      return updated;
    });

    const nextIndex = safeActiveIndex < learningUnits.length - 1
      ? safeActiveIndex + 1
      : safeActiveIndex;

    handleSelectUnit(nextIndex);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-amber-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4" size={48}/>
        <h2 className="heading-xeriv text-xl text-white">جاري تجهيز المعمل الهندسي...</h2>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">الكراش كورس غير موجود!</h2>
      </div>
    );
  }

  const bp = course.courseBlueprint || {};
  const totalTrackable = Math.max(1, learningUnits.length);
  const progressPercent = Math.min(100, Math.round((completedModules.length / totalTrackable) * 100));
  const isAllCompleted = learningUnits.length > 0 && completedModules.length >= learningUnits.length;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: bp.courseTitle || course.articleTitle, url: shareUrl });
        return;
      } catch {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 animate-fade-in-up relative" dir="rtl">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-amber-900/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-10">
        {/* شريط العودة ومبدّل وضع العرض */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link className="inline-flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors font-bold text-sm" to="/forge">
            <ArrowRight className="w-4 h-4 shrink-0" size={16}/>
            <span>العودة لأكاديمية XERIV Forge</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center bg-[#0b1120] border border-slate-800 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  viewMode === 'interactive'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>المعمل المقسّم (وحدة بوحدة)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  viewMode === 'single'
                    ? 'bg-cyan-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>المرجع الكامل (صفحة واحدة)</span>
              </button>
            </div>

            {viewMode === 'single' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 px-4 h-10 rounded-full flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>طباعة / PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 px-4 h-10 rounded-full flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" size={15}/>
                  <span className="text-emerald-300">تم نسخ رابط المعمل</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" size={15}/>
                  <span>مشاركة الكراش كورس</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* بطاقة المهمة الهندسية (Mission Brief Hero) */}
        <div className="bg-gradient-to-br from-[#0b1120] via-[#091020] to-[#050811] border border-amber-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_50px_rgba(245,158,11,0.08)] space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-black">
            <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 text-amber-300 px-3.5 py-1.5 rounded-full">
              <GraduationCap className="w-4 h-4 shrink-0" size={15}/> XERIV FORGE • SILICON VALLEY LAB
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 text-slate-300 px-3.5 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 shrink-0 text-cyan-400" size={14}/> {bp.estimatedDuration || '90 دقيقة تطبيق هندسي مكثف'}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 text-emerald-300 px-3.5 py-1.5 rounded-full">
              <Award className="w-3.5 h-3.5 shrink-0" size={14}/> {bp.difficulty || 'مستوى تطبيقي متقدم'}
            </span>
          </div>

          <h1 className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
            {bp.courseTitle || course.articleTitle}
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            {bp.courseSubtitle || course.articleExcerpt}
          </p>

          {bp.targetOutcome && (
            <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3">
              <Target className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" size={20}/>
              <div className="text-sm text-emerald-100">
                <span className="font-black text-emerald-300 ml-1.5">المخرج النهائي للمتدرب:</span>
                {bp.targetOutcome}
              </div>
            </div>
          )}

          {/* شريط الإنجاز الحي */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-slate-300 flex items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0 text-amber-400" size={15}/> تقدمك التطبيقي في هذا الكراش كورس:
              </span>
              <span className="text-amber-400 font-mono">
                {progressPercent}% ({completedModules.length} / {totalTrackable} وحدات)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-l from-amber-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {isAllCompleted && (
              <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center gap-2 text-emerald-300 text-xs sm:text-sm font-black">
                <Trophy className="w-5 h-5 shrink-0 text-amber-400" size={18}/>
                <span>أنجزت جميع وحدات المعمل المعماري بنجاح! أصبحت جاهزاً لنشر المنظومة في بيئة الإنتاج.</span>
              </div>
            )}
          </div>
        </div>

        <div ref={stageTopRef} />

        {/* الوضع 1: المعمل التفاعلي المقسم (وحدة بوحدة) */}
        {viewMode === 'interactive' && activeUnit && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الجانبية للمنهج */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#0b1120] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 shrink-0 text-amber-400" size={17}/>
                  <h2 className="text-sm font-black text-white">هيكل المنهج الهندسي</h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  {learningUnits.length} وحدات
                </span>
              </div>

              <div className="space-y-2 max-h-[65vh] overflow-y-auto pl-1 custom-scrollbar">
                {learningUnits.map((unit, idx) => {
                  const isActive = idx === safeActiveIndex;
                  const isDone = completedModules.includes(idx);

                  return (
                    <button
                      key={`nav-unit-${idx}`}
                      type="button"
                      onClick={() => handleSelectUnit(idx)}
                      className={`w-full text-right p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/15 border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.1)]'
                          : isDone
                          ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-500/40'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 mt-0.5 font-mono transition-colors ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : isActive
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" size={14} strokeWidth={3}/> : String(idx + 1).padStart(2, '0')}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p
                          className={`text-xs sm:text-sm font-black leading-snug line-clamp-2 ${
                            isActive ? 'text-amber-200' : isDone ? 'text-emerald-200' : 'text-slate-200'
                          }`}
                        >
                          {unit.heading}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                          <span className="text-slate-400">{unit.badgeLabel}</span>
                          {unit.hasCode && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
                              <Code2 className="w-2.5 h-2.5 shrink-0" size={10}/> Code
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* مساحة عرض الوحدة المختارة */}
            <main className="lg:col-span-8">
              <div
                className={`bg-[#0b1120] border rounded-3xl p-6 md:p-9 transition-all ${
                  completedModules.includes(safeActiveIndex)
                    ? 'border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.06)]'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-xs shrink-0">
                      الوحدة {safeActiveIndex + 1} من {learningUnits.length}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{activeUnit.badgeLabel}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleModuleComplete(safeActiveIndex)}
                    className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border transition-all shrink-0 cursor-pointer ${
                      completedModules.includes(safeActiveIndex)
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-amber-500/40 hover:text-amber-300'
                    }`}
                  >
                    {completedModules.includes(safeActiveIndex) ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" size={16}/>
                    ) : (
                      <Circle className="w-4 h-4 shrink-0" size={16}/>
                    )}
                    <span>{completedModules.includes(safeActiveIndex) ? 'مكتملة' : 'تحديد كمكتملة'}</span>
                  </button>
                </div>

                <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white mb-6 leading-snug">
                  {activeUnit.heading}
                </h2>

                <RichArticleRenderer section={activeUnit}/>

                {/* أزرار التنقل السفلية */}
                <div className="pt-6 mt-8 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={safeActiveIndex === 0}
                    onClick={() => handleSelectUnit(safeActiveIndex - 1)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none border border-slate-700 text-slate-200 text-xs sm:text-sm font-black transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 shrink-0" size={16}/>
                    <span>الوحدة السابقة</span>
                  </button>

                  {safeActiveIndex < learningUnits.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(245,158,11,0.25)] transition-all cursor-pointer"
                    >
                      <span>إتمام الوحدة والانتقال للتالية</span>
                      <ChevronLeft className="w-4 h-4 shrink-0" size={17}/>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-emerald-500 to-cyan-400 hover:from-emerald-400 hover:to-cyan-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(16,185,129,0.25)] transition-all cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 shrink-0" size={16}/>
                      <span>إنهاء الكراش كورس واستلام الإنجاز</span>
                    </button>
                  )}
                </div>
              </div>
            </main>
          </div>
        )}

        {/* الوضع 2: المرجع الشامل (صفحة واحدة متصلة) */}
        {viewMode === 'single' && (
          <div className="max-w-5xl mx-auto space-y-8">
            {learningUnits.map((unit, idx) => {
              const isDone = completedModules.includes(idx);
              return (
                <div
                  key={`single-unit-${idx}`}
                  className={`bg-[#0b1120] border rounded-3xl p-6 md:p-8 transition-all ${
                    isDone ? 'border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.06)]' : 'border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-sm flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <h2 className="heading-xeriv text-xl sm:text-2xl font-black text-white">
                        {unit.heading}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleModuleComplete(idx)}
                      className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border transition-all shrink-0 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-amber-500/40 hover:text-amber-300'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" size={16}/>
                      ) : (
                        <Circle className="w-4 h-4 shrink-0" size={16}/>
                      )}
                      <span>{isDone ? 'مكتملة' : 'تحديد كمكتملة'}</span>
                    </button>
                  </div>

                  <RichArticleRenderer section={unit}/>
                </div>
              );
            })}
          </div>
        )}

        {/* جسر التحويل إلى Xeriv Systems */}
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-[#0b1120] via-[#0d1528] to-[#071324] border border-amber-500/35 rounded-3xl p-8 md:p-10 shadow-[0_0_45px_rgba(245,158,11,0.12)] relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="w-20 h-20 shrink-0 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400">
              <MonitorSmartphone className="w-10 h-10" size={40} strokeWidth={1.5}/>
            </div>
            <div className="flex-1 text-center md:text-right space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full">
                <Zap className="w-3 h-3 shrink-0" size={12}/> XERIV SYSTEMS EXECUTION BRIDGE
              </div>
              <h3 className="heading-xeriv text-2xl font-black text-white">
                {conversionBridge?.headline || bp.xerivConversionBridge?.headline || 'هل تريد تشغيل هذه المنظومة في شركتك بالكامل؟'}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {conversionBridge?.description ||
                  bp.xerivConversionBridge?.description ||
                  'مهندسو Xeriv Systems يبنون ويخصصون لك هذه البنية البرمجية بالكامل لتعمل في بيئة الإنتاج الخاصة بك بأعلى معايير الأداء والأمان لعام 2026.'}
              </p>
            </div>
            <div className="shrink-0 w-full md:w-auto">
              <Link className="w-full sm:w-auto bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(245,158,11,0.35)] hover:scale-105" to="/systems">
                <span>{conversionBridge?.ctaButtonText || bp.xerivConversionBridge?.ctaButtonText || 'استكشف أنظمة XERIV'}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rotate-180" size={18}/>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrashCourseDetails;