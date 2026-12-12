import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Download,
  Sparkles,
  Layers,
  Terminal,
  AlertOctagon,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  BookOpen,
  Flame,
  Wrench
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import AccessibilityControls from '../components/AccessibilityControls';

const PublicBlueprintDeck = ({ deckData }) => {
  const { slug = 'default-deck', blueprint, author } = deckData || {};
  const storageKey = `xeriv_blueprint_progress_${slug}`;
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [completedTasks, setCompletedTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'roadmap' | 'slides' | 'arsenal' | 'pitfalls'
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(completedTasks));
    } catch {
      // ignore storage quota errors
    }
  }, [completedTasks, storageKey]);

  const toggleTask = (taskId) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // حساب إحصائيات التقدم الحية
  const { totalTasks, doneCount, progressPercent } = useMemo(() => {
    const phases = blueprint?.phases || [];
    let total = 0;
    let done = 0;
    phases.forEach((p) => {
      (p.tasks || []).forEach((t) => {
        total += 1;
        if (completedTasks[t.id]) done += 1;
      });
    });
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { totalTasks: total, doneCount: done, progressPercent: pct };
  }, [blueprint, completedTasks]);

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // تصدير المخطط كاملاً كملف Markdown نظيف للزائر
  const handleDownloadMarkdown = () => {
    if (!blueprint) return;
    const lines = [
      `# ${blueprint.hero?.title || 'XERIV Execution Blueprint'}`,
      `> ${blueprint.hero?.sourceBadge || ''}`,
      '',
      `${blueprint.hero?.subtitle || ''}`,
      '',
      `## الخلاصة الهندسية`,
      `- **القاعدة الذهبية:** ${blueprint.executiveSummary?.goldenRule || ''}`,
      `- **النتيجة المتوقعة:** ${blueprint.executiveSummary?.expectedOutcome || ''}`,
      '',
      `## خارطة التنفيذ العملية`
    ];

    (blueprint.phases || []).forEach((p) => {
      lines.push(`\n### ${p.timeframe}: ${p.title}`);
      lines.push(`*الهدف:* ${p.objective}\n`);
      (p.tasks || []).forEach((t) => {
        const mark = completedTasks[t.id] ? 'x' : ' ';
        lines.push(`- [${mark}] **${t.title}** (${t.timeEstimate}) — ${t.actionDetail} \`[${t.toolOrCommand}]\``);
      });
    });

    if (blueprint.slideDeepDives?.length) {
      lines.push(`\n## كواليس وتفكيك الشرائح`);
      blueprint.slideDeepDives.forEach((s) => {
        lines.push(`\n### شريحة ${String(s.slideNumber).padStart(2, '0')}: ${s.slideTitle}`);
        lines.push(`${s.deepExplanation}`);
        (s.actionableChecklist || []).forEach((c) => lines.push(`- ${c}`));
      });
    }

    if (blueprint.copyPasteArsenal?.length) {
      lines.push(`\n## ترسانة القوالب والأوامر الجاهزة`);
      blueprint.copyPasteArsenal.forEach((a) => {
        lines.push(`\n### ${a.title}`);
        lines.push(a.description);
        lines.push('```' + (a.language || '') + '\n' + a.content + '\n```');
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-blueprint.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!blueprint) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-6 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA] text-slate-600' : 'bg-[#05080F] text-white'
        }`}
        dir="rtl"
      >
        <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          جاري تحميل المخطط التنفيذي...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen selection:bg-emerald-500/30 pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight
          ? 'bg-[#F4F6FA] text-slate-800 selection:text-emerald-900'
          : 'bg-[#05080F] text-slate-100 selection:text-emerald-200'
      }`}
      dir="rtl"
    >
      {/* 1. الشريط العلوي المثبت (5-Second Trust Bridge + Live Progress) */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300 ${
          isLight
            ? 'bg-white/90 border-slate-200/90 shadow-xs'
            : 'bg-[#05080F]/85 border-slate-800/80'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center font-['Alexandria',sans-serif] font-black text-xs shrink-0 ${
                isLight
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              }`}
            >
              X
            </div>
            <div className="min-w-0">
              <div
                className={`text-[11px] font-bold truncate flex items-center gap-1.5 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                <ShieldCheck size={13} className="shrink-0" />
                {blueprint.hero?.sourceBadge || 'مخطط تنفيذي معتمد'}
              </div>
              <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                إعداد: {author?.name || 'غربي محمد الشريف'} • كلمة المفتاح:{' '}
                <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                  "{blueprint.hero?.keyword}"
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <AccessibilityControls />

            {/* عداد الإنجاز الحي */}
            <div
              className={`hidden sm:flex items-center gap-2 border px-3 py-1.5 rounded-xl ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                إنجازك:
              </span>
              <span
                className={`text-xs font-mono font-black ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                {doneCount}/{totalTasks} ({progressPercent}%)
              </span>
            </div>

            <button
              onClick={handleDownloadMarkdown}
              className={`border text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
              }`}
              title="حفظ المخطط كملف Markdown على جهازك"
            >
              <Download size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
              <span className="hidden sm:inline">حفظ الدليل</span>
            </button>
          </div>
        </div>

        {/* شريط التقدم المتوهج */}
        <div className={`w-full h-1 ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`}>
          <div
            className="h-full bg-gradient-to-l from-emerald-500 to-teal-500 transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8 space-y-10">
        {/* 2. بطاقة الوفاء الفوري بالوعد (Hero Section) */}
        <section
          className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 transition-all ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.06)]'
              : 'bg-gradient-to-b from-slate-900/90 to-[#080D18] border-slate-800 shadow-2xl'
          }`}
        >
          <div
            className={`absolute -top-24 -left-24 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
              isLight ? 'bg-emerald-400/15' : 'bg-emerald-500/10'
            }`}
          />

          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[11px] font-bold border px-3 py-1 rounded-full flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                <Sparkles size={12} /> تم فتح المخطط الكامل
              </span>
              {blueprint.hero?.estimatedTime && (
                <span
                  className={`text-[11px] border px-3 py-1 rounded-full flex items-center gap-1.5 ${
                    isLight
                      ? 'text-slate-600 bg-slate-50 border-slate-200'
                      : 'text-slate-400 bg-slate-950 border-slate-800'
                  }`}
                >
                  <Clock size={12} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />{' '}
                  {blueprint.hero.estimatedTime}
                </span>
              )}
            </div>

            <h1
              className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-4xl font-black leading-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {blueprint.hero?.title}
            </h1>

            <p
              className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              {blueprint.hero?.subtitle}
            </p>

            {/* بطاقات الخلاصة الهندسية */}
            {blueprint.executiveSummary && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-emerald-700' : 'text-emerald-400'
                    }`}
                  >
                    القاعدة الذهبية
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.goldenRule}
                  </p>
                </div>
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-cyan-700' : 'text-cyan-400'
                    }`}
                  >
                    الجوهر المعماري
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.coreInsight}
                  </p>
                </div>
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-amber-700' : 'text-amber-400'
                    }`}
                  >
                    المخرج النهائي
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.expectedOutcome}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. شريط التنقل السريع بين أقسام الغرفة */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: 'العرض الشامل', icon: Layers },
            { id: 'roadmap', label: `خارطة التنفيذ (${totalTasks})`, icon: CheckCircle2 },
            { id: 'slides', label: 'كواليس الشرائح', icon: BookOpen },
            { id: 'arsenal', label: 'ترسانة النسخ الفوري', icon: Terminal },
            { id: 'pitfalls', label: 'فخاخ قاتلة', icon: AlertOctagon }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-['Alexandria',sans-serif] font-bold border whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-xs'
                      : 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* 4. القسم الأول: خارطة التنفيذ التفاعلية (Interactive Roadmap) */}
        {(activeTab === 'all' || activeTab === 'roadmap') && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <Flame size={20} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                خارطة التنفيذ العملية (اضغط لإنجاز المهام)
              </h2>
              <span
                className={`text-xs font-mono border px-3 py-1 rounded-full ${
                  isLight
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30'
                }`}
              >
                {progressPercent}% مكتمل
              </span>
            </div>

            <div className="space-y-4">
              {(blueprint.phases || []).map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className={`rounded-2xl border overflow-hidden transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-[#090E1A] border-slate-800/90'
                  }`}
                >
                  <div
                    className={`p-5 border-b flex flex-wrap items-center justify-between gap-2 ${
                      isLight
                        ? 'bg-slate-50/90 border-slate-200/80'
                        : 'bg-slate-900/60 border-slate-800/80'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[11px] font-mono font-bold ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {phase.timeframe}
                      </span>
                      <h3
                        className={`font-['Alexandria',sans-serif] text-base sm:text-lg font-black mt-0.5 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {phase.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs border px-3 py-1 rounded-lg ${
                        isLight
                          ? 'text-slate-600 bg-white border-slate-200'
                          : 'text-slate-400 bg-slate-950 border-slate-800'
                      }`}
                    >
                      الهدف: {phase.objective}
                    </span>
                  </div>

                  <div
                    className={`divide-y ${
                      isLight ? 'divide-slate-200/70' : 'divide-slate-800/60'
                    }`}
                  >
                    {(phase.tasks || []).map((task) => {
                      const isDone = !!completedTasks[task.id];
                      return (
                        <div
                          key={task.id}
                          onClick={() => toggleTask(task.id)}
                          className={`p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-all ${
                            isDone
                              ? isLight
                                ? 'bg-emerald-50/50'
                                : 'bg-emerald-950/15'
                              : isLight
                              ? 'hover:bg-slate-50'
                              : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <button
                            type="button"
                            className="mt-0.5 shrink-0 focus:outline-none"
                          >
                            {isDone ? (
                              <CheckCircle2
                                size={20}
                                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                              />
                            ) : (
                              <Circle
                                size={20}
                                className={isLight ? 'text-slate-400' : 'text-slate-600'}
                              />
                            )}
                          </button>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-['Alexandria',sans-serif] font-black transition-all ${
                                  isDone
                                    ? 'line-through text-slate-400'
                                    : isLight
                                    ? 'text-slate-900'
                                    : 'text-white'
                                }`}
                              >
                                {task.title}
                              </span>
                              {task.critical && (
                                <span
                                  className={`text-[10px] font-bold border px-2 py-0.5 rounded ${
                                    isLight
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  خطوة حاسمة
                                </span>
                              )}
                              {task.timeEstimate && (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  ⏱ {task.timeEstimate}
                                </span>
                              )}
                            </div>

                            <p
                              className={`text-xs leading-relaxed ${
                                isDone
                                  ? 'text-slate-400'
                                  : isLight
                                  ? 'text-slate-600'
                                  : 'text-slate-300'
                              }`}
                            >
                              {task.actionDetail}
                            </p>

                            {task.toolOrCommand && (
                              <div className="pt-1 flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono border px-2.5 py-1 rounded-lg ${
                                    isLight
                                      ? 'bg-slate-100 border-slate-200 text-cyan-800'
                                      : 'bg-slate-950 border-slate-800 text-cyan-300'
                                  }`}
                                >
                                  <Wrench size={11} />
                                  {task.toolOrCommand}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. القسم الثاني: كواليس الشرائح (سد الفجوة بين الكاروسيل والموقع) */}
        {(activeTab === 'all' || activeTab === 'slides') &&
          blueprint.slideDeepDives?.length > 0 && (
            <section className="space-y-5">
              <div>
                <h2
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <BookOpen size={20} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  كواليس التنفيذ: ما لم يتسع له منشور إنستغرام
                </h2>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  التفكيك التقني والأدوات الدقيقة وراء كل شريحة في القصة
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {blueprint.slideDeepDives.map((item) => (
                  <div
                    key={item.slideNumber}
                    className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-[#090E1A] border-slate-800'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-mono font-black border px-2.5 py-1 rounded-lg ${
                            isLight
                              ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                              : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          }`}
                        >
                          SLIDE {String(item.slideNumber).padStart(2, '0')}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isLight ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {item.slideTitle}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-xl border-r-2 border-emerald-500 text-xs italic ${
                          isLight
                            ? 'bg-slate-50 text-slate-700'
                            : 'bg-slate-950 text-slate-300'
                        }`}
                      >
                        "{item.promiseInSlide}"
                      </div>

                      <p
                        className={`text-xs leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {item.deepExplanation}
                      </p>

                      <ul className="space-y-1.5 pt-1">
                        {(item.actionableChecklist || []).map((check, idx) => (
                          <li
                            key={idx}
                            className={`text-xs flex items-start gap-2 ${
                              isLight ? 'text-slate-700' : 'text-slate-300'
                            }`}
                          >
                            <span
                              className={`font-bold mt-0.5 ${
                                isLight ? 'text-emerald-600' : 'text-emerald-400'
                              }`}
                            >
                              ✓
                            </span>
                            <span>{check}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {item.recommendedTools?.length > 0 && (
                      <div
                        className={`pt-3 border-t flex flex-wrap gap-1.5 ${
                          isLight ? 'border-slate-200/80' : 'border-slate-800/80'
                        }`}
                      >
                        {item.recommendedTools.map((tool, i) => (
                          <span
                            key={i}
                            className={`text-[10px] font-mono border px-2.5 py-1 rounded-md ${
                              isLight
                                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                                : 'bg-slate-900 border-slate-700 text-emerald-300'
                            }`}
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* 6. القسم الثالث: ترسانة النسخ الفوري (Copy-Paste Arsenal) */}
        {(activeTab === 'all' || activeTab === 'arsenal') &&
          blueprint.copyPasteArsenal?.length > 0 && (
            <section className="space-y-5">
              <div>
                <h2
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <Terminal
                    size={20}
                    className={isLight ? 'text-purple-600' : 'text-purple-400'}
                  />
                  ترسانة النسخ والتطبيق الفوري
                </h2>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  برومبتات وأوامر وقوالب جاهزة للاستخدام المباشر في مشروعك
                </p>
              </div>

              <div className="space-y-4">
                {blueprint.copyPasteArsenal.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border overflow-hidden transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-[#070B14] border-slate-800'
                    }`}
                  >
                    <div
                      className={`p-4 border-b flex items-center justify-between gap-3 ${
                        isLight
                          ? 'bg-slate-50 border-slate-200/80'
                          : 'bg-slate-900/70 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-mono font-bold border px-2 py-0.5 rounded ${
                              isLight
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            }`}
                          >
                            {item.category}
                          </span>
                          <h3
                            className={`font-['Alexandria',sans-serif] text-sm font-black ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>
                        <p
                          className={`text-xs mt-1 ${
                            isLight ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>

                      <button
                        onClick={() => handleCopyText(item.id, item.content)}
                        className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                          isLight
                            ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-xs'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                        }`}
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check
                              size={14}
                              className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                            />
                            <span className={isLight ? 'text-emerald-700' : 'text-emerald-300'}>
                              تم النسخ
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>نسخ القالب</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre
                      dir="ltr"
                      className={`p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed whitespace-pre-wrap ${
                        isLight ? 'bg-[#0B1120]' : 'bg-[#04070D]'
                      }`}
                    >
                      {item.content}
                    </pre>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* 7. القسم الرابع: فخاخ قاتلة وكيفية تجنبها */}
        {(activeTab === 'all' || activeTab === 'pitfalls') && blueprint.pitfalls?.length > 0 && (
          <section className="space-y-4">
            <h2
              className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              <AlertOctagon size={20} className={isLight ? 'text-rose-600' : 'text-rose-400'} />
              3 فخاخ ستعيدك لنقطة الصفر (تجنبها)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {blueprint.pitfalls.map((pit, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-[#090E1A] border-slate-800'
                  }`}
                >
                  <div
                    className={`text-xs font-['Alexandria',sans-serif] font-black ${
                      isLight ? 'text-rose-700' : 'text-rose-400'
                    }`}
                  >
                    ✕ {pit.mistake}
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {pit.whyItFails}
                  </p>
                  <div
                    className={`pt-2 border-t text-xs font-bold ${
                      isLight
                        ? 'border-slate-200/80 text-emerald-800'
                        : 'border-slate-800/80 text-emerald-300'
                    }`}
                  >
                    ✓ البديل الصحيح:{' '}
                    <span
                      className={`font-normal ${
                        isLight ? 'text-slate-700' : 'text-slate-200'
                      }`}
                    >
                      {pit.fix}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. خاتمة التحويل الذكي (Soft Conversion بعد تقديم القيمة الكاملة) */}
        {blueprint.conversionCta && (
          <section
            className={`rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all ${
              isLight
                ? 'bg-gradient-to-l from-emerald-50/90 via-white to-slate-50 border-emerald-300/80 shadow-[0_14px_40px_rgba(16,185,129,0.08)]'
                : 'bg-gradient-to-l from-emerald-950/50 via-slate-900 to-slate-950 border-emerald-500/30'
            }`}
          >
            <div className="space-y-2 text-center sm:text-right">
              <h3
                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg sm:text-xl font-black ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {blueprint.conversionCta.headline}
              </h3>
              <p
                className={`text-xs sm:text-sm max-w-xl ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {blueprint.conversionCta.subtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                onClick={handleDownloadMarkdown}
                className={`border text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 shadow-xs'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white'
                }`}
              >
                <Download size={15} />
                {blueprint.conversionCta.secondaryActionText || 'تحميل الدليل'}
              </button>

              <a
                href="#contact"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-['Alexandria',sans-serif] font-black px-5 py-3 rounded-xl flex items-center gap-1.5 shadow-[0_10px_25px_rgba(16,185,129,0.28)] transition-all"
              >
                {blueprint.conversionCta.primaryActionText || 'تواصل معي الآن'}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default PublicBlueprintDeck;