import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Share2, Check, CheckCircle2, Clock, Award,
  Layers, Terminal, LayoutList, FileText, ChevronLeft,
  ChevronRight, Sparkles, Loader2, Trophy, Code2, Rocket, Printer
} from 'lucide-react';
import RichArticleRenderer from '../components/RichArticleRenderer';

const CrashCourseDetails = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // وضع العرض: 'interactive' (مقسم لوحدات تفاعلية) أو 'single' (صفحة واحدة شاملة)
  const [viewMode, setViewMode] = useState('interactive');
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);
  const [completedUnits, setCompletedUnits] = useState([]);
  const [copiedLink, setCopiedLink] = useState(false);

  const stageTopRef = useRef(null);

  // 1. جلب بيانات الكراش كورس من السيرفر
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success && res.data.data) {
          setCourse(res.data.data);
        } else {
          setError('تعذر العثور على هذا الكراش كورس.');
        }
      } catch (err) {
        console.error('Error fetching crash course:', err);
        setError('حدث خطأ أثناء تحميل المنهج الهندسي.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  // 2. استرجاع تقدم المتدرب المحفوظ محلياً لهذا الكورس
  useEffect(() => {
    if (!id) return;
    try {
      const savedCompleted = JSON.parse(localStorage.getItem(`xeriv_forge_done_${id}`) || '[]');
      const savedActive = Number(localStorage.getItem(`xeriv_forge_active_${id}`) || 0);
      if (Array.isArray(savedCompleted)) setCompletedUnits(savedCompleted);
      if (!Number.isNaN(savedActive) && savedActive >= 0) setActiveUnitIndex(savedActive);
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [id]);

  // حفظ التقدم تلقائياً عند كل تغيير
  const persistProgress = (nextCompleted, nextActive) => {
    try {
      localStorage.setItem(`xeriv_forge_done_${id}`, JSON.stringify(nextCompleted));
      localStorage.setItem(`xeriv_forge_active_${id}`, String(nextActive));
    } catch {
      // تجاهل
    }
  };

  // 3. بناء وحدات المنهج وفصل بطاقة التحويل المؤسسي (XERIV Conversion Bridge)
  const { learningUnits, conversionBridge } = useMemo(() => {
    if (!course) return { learningUnits: [], conversionBridge: null };

    const cb = course.courseBlueprint || {};
    const rawSections = Array.isArray(course.sections) ? course.sections : [];

    // التحقق مما إذا كان القسم الأخير هو بطاقة الدعوة لخدمات XERIV Systems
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
            ctaButtonText: 'اطلب هندسة النظام من فريق XERIV Systems'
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
      if (idx === 0) badgeLabel = 'البنية التحتية والمصفوفة';
      else if (idx === filteredSections.length - 1 && filteredSections.length > 2) {
        badgeLabel = 'اقتصاديات الوحدة والإطلاق';
      }

      return {
        ...sec,
        unitIndex: idx,
        hasCode,
        badgeLabel
      };
    });

    return { learningUnits: units, conversionBridge: bridge };
  }, [course]);

  // التأكد من بقاء المؤشر ضمن الحدود الصحيحة
  const safeActiveIndex = learningUnits.length > 0
    ? Math.min(activeUnitIndex, learningUnits.length - 1)
    : 0;

  const activeUnit = learningUnits[safeActiveIndex] || null;

  const progressPercent = learningUnits.length > 0
    ? Math.round((completedUnits.length / learningUnits.length) * 100)
    : 0;

  // التنقل لوحدة محددة مع تمرير سلس لبداية مساحة العمل
  const handleSelectUnit = (index) => {
    setActiveUnitIndex(index);
    persistProgress(completedUnits, index);
    if (stageTopRef.current) {
      const y = stageTopRef.current.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  // تبديل حالة إكمال وحدة معينة
  const toggleUnitCompleted = (index) => {
    const exists = completedUnits.includes(index);
    const nextCompleted = exists
      ? completedUnits.filter((i) => i !== index)
      : [...completedUnits, index];
    setCompletedUnits(nextCompleted);
    persistProgress(nextCompleted, safeActiveIndex);
  };

  // إتمام الوحدة الحالية والانتقال التلقائي للتالية
  const handleCompleteAndNext = () => {
    const nextCompleted = completedUnits.includes(safeActiveIndex)
      ? completedUnits
      : [...completedUnits, safeActiveIndex];

    const hasNext = safeActiveIndex < learningUnits.length - 1;
    const nextIndex = hasNext ? safeActiveIndex + 1 : safeActiveIndex;

    setCompletedUnits(nextCompleted);
    setActiveUnitIndex(nextIndex);
    persistProgress(nextCompleted, nextIndex);

    if (stageTopRef.current) {
      const y = stageTopRef.current.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-amber-400">
        <Loader2 className="animate-spin" size="{46}"/>
        <p className="text-sm font-bold text-slate-400">جاري تجهيز المعمل المعماري والأكواد الإنتاجية...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen pt-36 px-6 text-center space-y-4" dir="rtl">
        <p className="text-xl font-black text-rose-400">{error || 'الكراش كورس غير متاح'}</p>
        <Link className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-sm" to="/forge">
          <ArrowRight size="{16}"/> العودة لأكاديمية XERIV Forge
        </Link>
      </div>
    );
  }

  const bp = course.courseBlueprint || {};
  const isAllCompleted = learningUnits.length > 0 && completedUnits.length === learningUnits.length;

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden" dir="rtl">
      {/* إضاءات خلفية */}
      <div className="absolute top-10 right-1/4 w-[500px] h-[500px] bg-amber-500/8 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[450px] h-[450px] bg-cyan-500/8 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto space-y-8 relative z-10">
        {/* 1. الشريط العلوي: العودة + مبدل وضع العرض + المشاركة */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-amber-400 transition-colors" to="/forge">
            <ArrowRight size="{16}"/>
            <span>العودة لأكاديمية XERIV Forge</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            {/* مبدّل وضع العرض (وحدة بوحدة vs صفحة واحدة) */}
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
                <LayoutList size="{14}"/>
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
                <FileText size="{14}"/>
                <span>المرجع الكامل (صفحة واحدة)</span>
              </button>
            </div>

            {viewMode === 'single' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
              >
                <Printer size="{14}"/>
                <span>طباعة / PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0b1120] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-200 text-xs font-bold transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="text-emerald-400" size="{14}"/>
                  <span className="text-emerald-300">تم نسخ الرابط</span>
                </>
              ) : (
                <>
                  <Share2 className="text-amber-400" size="{14}"/>
                  <span>مشاركة الكراش كورس</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 2. بطاقة الترويسة وشريط التقدم */}
        <div className="bg-gradient-to-b from-[#0d1528] to-[#080d1a] border border-amber-500/25 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-black">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300">
              <Sparkles size="{13}"/> XERIV FORGE • SILICON VALLEY LAB
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 text-cyan-300">
              <Clock size="{13}"/> {bp.estimatedDuration || '90 دقيقة تطبيق هندسي مكثف'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 text-slate-300">
              <Award className="text-amber-400" size="{13}"/> {bp.difficulty || 'مستوى متقدم — هندسة الإنتاج'}
            </span>
          </div>

          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h1 className="heading-xeriv text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              {bp.courseTitle || course.articleTitle}
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              {bp.courseSubtitle || course.articleExcerpt}
            </p>
          </div>

          {bp.targetOutcome && (
            <div className="max-w-4xl mx-auto bg-emerald-950/35 border border-emerald-500/30 rounded-2xl px-5 py-3.5 flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
              <p className="text-xs sm:text-sm text-emerald-200 font-bold">
                <span className="text-emerald-400 font-black">المخرج النهائي للمتدرب: </span>
                {bp.targetOutcome}
              </p>
            </div>
          )}

          {/* شريط التقدم التفاعلي */}
          <div className="max-w-4xl mx-auto pt-2 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Terminal className="text-amber-400" size="{14}"/>
                تقدمك التطبيقي في هذا الكراش كورس:
              </span>
              <span className={isAllCompleted ? 'text-emerald-400' : 'text-amber-400'} dir="ltr">
                {progressPercent}% ({completedUnits.length} / {learningUnits.length} وحدات)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  isAllCompleted
                    ? 'bg-gradient-to-l from-emerald-400 to-cyan-400'
                    : 'bg-gradient-to-l from-amber-400 to-yellow-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {isAllCompleted && (
              <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center gap-2 text-emerald-300 text-xs sm:text-sm font-black">
                <Trophy className="text-amber-400" size="{18}"/>
                <span>أنجزت جميع وحدات المعمل المعماري بنجاح! أصبحت جاهزاً لنشر المنظومة في بيئة الإنتاج.</span>
              </div>
            )}
          </div>
        </div>

        {/* نقطة مرجعية للتمرير السلس */}
        <div ref={stageTopRef} />

        {/* ===================================================================== */}
        {/* 3. وضع المعمل المقسّم (Interactive Syllabus Workspace)                */}
        {/* ===================================================================== */}
        {viewMode === 'interactive' && activeUnit && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الجانبية للمنهج (Sticky Syllabus Sidebar) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#0b1120] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <Layers className="text-amber-400" size="{17}"/>
                  <h2 className="text-sm font-black text-white">هيكل المنهج الهندسي</h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  {learningUnits.length} وحدات
                </span>
              </div>

              <div className="space-y-2 max-h-[65vh] overflow-y-auto pl-1 custom-scrollbar">
                {learningUnits.map((unit, idx) => {
                  const isActive = idx === safeActiveIndex;
                  const isDone = completedUnits.includes(idx);

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectUnit(idx)}
                      className={`w-full text-right p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/12 border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.1)]'
                          : isDone
                          ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-500/40'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      {/* رقم الوحدة أو علامة الإكمال */}
                      <div
                        className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 mt-0.5 font-mono transition-colors ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : isActive
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check size="{14}" strokeWidth="{3}"/> : String(idx + 1).padStart(2, '0')}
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
                              <Code2 size="{10}"/> Code
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* مساحة العمل النشطة للوحدة المختارة (Active Unit Stage) */}
            <main className="lg:col-span-8 space-y-6">
              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-7">
                {/* رأس الوحدة وزر الإكمال */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-black font-mono">
                      الوحدة {safeActiveIndex + 1} من {learningUnits.length}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{activeUnit.badgeLabel}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleUnitCompleted(safeActiveIndex)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                      completedUnits.includes(safeActiveIndex)
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <CheckCircle2 size="{15}"/>
                    <span>
                      {completedUnits.includes(safeActiveIndex) ? 'مكتملة ✓' : 'تحديد كمكتملة'}
                    </span>
                  </button>
                </div>

                {/* عنوان الوحدة */}
                <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white leading-snug">
                  {activeUnit.heading}
                </h2>

                {/* محتوى الوحدة الغني (جداول، أكواد، تحذيرات إنتاجية) */}
                <RichArticleRenderer section="{activeUnit}"/>

                {/* أزرار التنقل السفلية بين الوحدات */}
                <div className="pt-6 mt-8 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={safeActiveIndex === 0}
                    onClick={() => handleSelectUnit(safeActiveIndex - 1)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none border border-slate-700 text-slate-200 text-xs sm:text-sm font-black transition-all cursor-pointer"
                  >
                    <ChevronRight size="{16}"/>
                    <span>الوحدة السابقة</span>
                  </button>

                  {safeActiveIndex < learningUnits.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(245,158,11,0.25)] transition-all cursor-pointer"
                    >
                      <span>إتمام الوحدة والانتقال للتالية</span>
                      <ChevronLeft size="{17}"/>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-emerald-500 to-cyan-400 hover:from-emerald-400 hover:to-cyan-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(16,185,129,0.25)] transition-all cursor-pointer"
                    >
                      <Trophy size="{16}"/>
                      <span>إنهاء الكراش كورس واستلام الإنجاز</span>
                    </button>
                  )}
                </div>
              </div>
            </main>
          </div>
        )}

        {/* ===================================================================== */}
        {/* 4. وضع المرجع الكامل (Single-Page Full Blueprint View)                */}
        {/* ===================================================================== */}
        {viewMode === 'single' && (
          <div className="max-w-5xl mx-auto space-y-8">
            {learningUnits.map((unit, idx) => {
              const isDone = completedUnits.includes(idx);
              return (
                <section
                  key={idx}
                  className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center font-mono">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-bold text-amber-300">{unit.badgeLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleUnitCompleted(idx)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        isDone
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      <CheckCircle2 size="{15}"/>
                      <span>{isDone ? 'مكتملة ✓' : 'تحديد كمكتملة'}</span>
                    </button>
                  </div>

                  <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white leading-snug">
                    {unit.heading}
                  </h2>

                  <RichArticleRenderer section="{unit}"/>
                </section>
              );
            })}
          </div>
        )}

        {/* 5. بطاقة الانتقال للأنظمة المؤسسية (XERIV Conversion Bridge) */}
        {conversionBridge && (
          <div className="max-w-5xl mx-auto bg-gradient-to-l from-amber-500/15 via-[#0b1120] to-cyan-500/10 border border-amber-500/35 rounded-3xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-400">
                <Rocket size="{15}"/>
                <span>XERIV SYSTEMS • ENTERPRISE INFRASTRUCTURE</span>
              </div>
              <h3 className="heading-xeriv text-xl sm:text-2xl font-black text-white leading-snug">
                {conversionBridge.headline}
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {conversionBridge.description}
              </p>
            </div>

            <Link className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shrink-0 shadow-lg transition-all" to="/systems">
              <span>{conversionBridge.ctaButtonText || 'استكشف أنظمة XERIV Systems'}</span>
              <ChevronLeft size="{16}"/>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CrashCourseDetails;