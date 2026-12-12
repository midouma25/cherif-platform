import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Clock, Share2, MonitorSmartphone, Zap,
  Hexagon, Loader2, Check, ListTree
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import RichArticleRenderer from '../components/RichArticleRenderer';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArticle = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setArticle(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching article:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center pt-32 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA] text-cyan-700' : 'text-cyan-500'
        }`}
      >
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2
          className={`heading-xeriv font-['Alexandria',sans-serif] text-xl ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          جاري تحميل المعرفة...
        </h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center pt-32 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA]' : ''
        }`}
      >
        <h2
          className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl ${
            isLight ? 'text-rose-600' : 'text-rose-500'
          }`}
        >
          المقال غير موجود أو تم حذفه!
        </h2>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // حساب وقت القراءة التقديري من إجمالي الكلمات
  const totalWords = (article.sections || []).reduce(
    (acc, sec) => acc + String(sec.body || '').split(/\s+/).length,
    0
  );
  const estimatedMinutes = Math.max(2, Math.ceil(totalWords / 180));

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.articleTitle, url: shareUrl });
        return;
      } catch {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const scrollToSection = (idx) => {
    const el = document.getElementById(`article-sec-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tagsList =
    Array.isArray(article.tags) && article.tags.length > 0
      ? article.tags
      : ['XERIV Pulse 2026', 'AI Ecosystem'];

  return (
    <div
      className={`min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'text-slate-100'
      }`}
      dir="rtl"
    >
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 rounded-full blur-[150px] pointer-events-none ${
          isLight ? 'bg-indigo-400/15' : 'bg-indigo-900/10'
        }`}
      />

      <div className="w-full max-w-4xl mx-auto relative z-10">
        {/* ترويسة المقال */}
        <div
          className={`mb-10 space-y-6 border-b pb-10 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <Link
            to="/pulse"
            className={`inline-flex items-center gap-2 transition-colors font-bold text-sm ${
              isLight ? 'text-slate-600 hover:text-cyan-700' : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>

          <div
            className={`flex flex-wrap items-center gap-3 text-xs font-bold ${
              isLight ? 'text-slate-500' : 'text-slate-500'
            }`}
          >
            <span
              className={`uppercase tracking-wider ${
                isLight ? 'text-indigo-700' : 'text-indigo-400'
              }`}
            >
              {article.category || 'هندسة النظم التقنية'}
            </span>
            <span>•</span>
            <span
              className={`flex items-center gap-1 ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              <Clock size={14} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />{' '}
              {estimatedMinutes} دقائق قراءة
            </span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl sm:text-4xl md:text-5xl font-black leading-tight ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            {article.articleTitle}
          </h1>
          <p
            className={`text-lg sm:text-xl font-medium leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            {article.articleExcerpt}
          </p>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full border flex items-center justify-center font-['Alexandria',sans-serif] font-black uppercase ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    : 'bg-cyan-900/40 border-cyan-500/30 text-cyan-400'
                }`}
              >
                {(article.authorName || 'XA').slice(0, 2)}
              </div>
              <div>
                <p className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {article.authorName || 'XERIV AutoFactory'}
                </p>
                <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {article.authorName && article.authorName !== 'XERIV AutoFactory'
                    ? 'مهندس نظم ومؤلف معتمد - XERIV Pulse'
                    : 'محرك النشر الآلي - XERIV Pulse'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className={`border px-3.5 h-10 rounded-full flex items-center justify-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {copiedShare ? (
                <>
                  <Check size={15} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                  <span className={isLight ? 'text-emerald-700' : 'text-emerald-300'}>
                    تم نسخ الرابط
                  </span>
                </>
              ) : (
                <>
                  <Share2 size={15} />
                  <span>مشاركة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* فهرس الفصول السريع (Table of Contents) */}
        {article.sections && article.sections.length > 2 && (
          <div
            className={`mb-12 border rounded-2xl p-5 space-y-3 transition-colors ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                : 'bg-[#0b1120]/90 border-slate-800'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-['Alexandria',sans-serif] font-black ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              <ListTree size={16} /> محاور وفصول المقال ({article.sections.length}):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {article.sections.map((sec, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToSection(idx)}
                  className={`text-right text-xs border rounded-xl px-3.5 py-2.5 transition-all flex items-center gap-2.5 truncate cursor-pointer ${
                    isLight
                      ? 'text-slate-700 hover:text-cyan-800 bg-slate-50 hover:bg-cyan-50/70 border-slate-200/80'
                      : 'text-slate-300 hover:text-cyan-300 bg-slate-900/70 hover:bg-slate-800/90 border-slate-800/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md font-mono text-[11px] font-black flex items-center justify-center shrink-0 ${
                      isLight ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-500/15 text-cyan-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate font-bold">{sec.heading}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* محتوى المقال (الفصول بالجداول التفاعلية والروابط) */}
        <div className="space-y-10">
          {(article.sections || []).map((section, idx) => (
            <div
              key={idx}
              id={`article-sec-${idx}`}
              className={`scroll-mt-28 pb-6 border-b last:border-b-0 ${
                isLight ? 'border-slate-200/70' : 'border-slate-800/40'
              }`}
            >
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black mb-6 leading-snug ${
                  isLight ? 'text-cyan-800' : 'text-cyan-400'
                }`}
              >
                {section.heading}
              </h2>

              <RichArticleRenderer section={section} />

              {/* الفخ التسويقي بعد الفصل الثاني */}
              {idx === 1 && (
                <div
                  className={`my-14 border rounded-3xl p-8 md:p-10 relative overflow-hidden group transition-all ${
                    isLight
                      ? 'bg-gradient-to-l from-cyan-50/90 via-white to-slate-50 border-cyan-200 shadow-[0_12px_35px_rgba(8,145,178,0.08)]'
                      : 'bg-gradient-to-r from-[#0b1120] to-[#071324] border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.1)]'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-blue-600" />
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all" />
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div
                      className={`w-20 h-20 shrink-0 border rounded-2xl flex items-center justify-center shadow-inner ${
                        isLight
                          ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                          : 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400'
                      }`}
                    >
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div
                        className={`inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full mb-1 ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-100/80'
                            : 'text-cyan-400 bg-cyan-950/50'
                        }`}
                      >
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3
                        className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟
                      </h3>
                      <p
                        className={`text-sm leading-relaxed max-w-lg ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        نحن في XERIV نبني أنظمة ERP و POS ومنصات أتمتة متكاملة باستخدام أحدث التقنيات لعام 2026، مصممة للعمل تحت الضغط ومدعومة بمحركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link
                        to="/systems"
                        className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-['Alexandria',sans-serif] font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_10px_25px_rgba(8,145,178,0.28)] hover:scale-105"
                      >
                        استكشف أنظمة XERIV <ArrowRight size={18} className="rotate-180" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* تذييل المقال */}
        <div
          className={`mt-16 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-6 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-bold ml-1 ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              التصنيفات:
            </span>
            {tagsList.map((tag, i) => (
              <span
                key={i}
                className={`text-xs border px-3 py-1.5 rounded-lg font-mono ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            to="/auth"
            className={`text-sm font-bold flex items-center gap-2 transition-colors ${
              isLight ? 'text-cyan-700 hover:text-cyan-600' : 'text-cyan-400 hover:text-cyan-300'
            }`}
          >
            <Hexagon size={16} /> انضم لمركز القيادة الموحد
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetails;