import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, User, Share2, MonitorSmartphone, Zap, CheckCircle2, Hexagon, Loader2 } from 'lucide-react';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArticle = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setArticle(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching article:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-cyan-500">
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2 className="heading-xeriv text-xl text-white">جاري تحميل المعرفة...</h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">المقال غير موجود أو تم حذفه!</h2>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        
        {/* ترويسة المقال */}
        <div className="mb-12 space-y-6 border-b border-slate-800/80 pb-10">
          <Link to="/pulse" className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors font-bold text-sm">
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>
          
          <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
            <span className="uppercase tracking-wider text-indigo-400">هندسة النظم التقنية</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Clock size={14} /> مقال دسم</span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
            {article.articleTitle}
          </h1>
          <p className="text-xl text-slate-400 font-medium leading-relaxed">
            {article.articleExcerpt}
          </p>




<div className="flex items-center justify-between pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black uppercase">
                {(article.authorName || 'XA').slice(0, 2)}
              </div>
              <div>
                <p className="text-white font-bold text-sm">
                  {article.authorName || 'XERIV AutoFactory'}
                </p>
                <p className="text-xs text-slate-400">
                  {article.authorName && article.authorName !== 'XERIV AutoFactory'
                    ? 'مهندس نظم ومؤلف معتمد - XERIV Pulse'
                    : 'محرك النشر الآلي - XERIV Pulse'}
                </p>
              </div>
            </div>
            <button className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 w-10 h-10 rounded-full flex items-center justify-center transition-colors">
              <Share2 size={16} />
            </button>
          </div>
        </div>




        {/* محتوى المقال (الفصول) */}
        <div className="text-slate-300 text-lg leading-[2.2] space-y-8 font-medium">
          {article.sections.map((section, idx) => (
            <div key={idx} className="mb-10">
              <h2 className="heading-xeriv text-2xl font-black text-white mb-6 text-cyan-400">
                {section.heading}
              </h2>
              <p className="whitespace-pre-line text-slate-300">
                {section.body}
              </p>
              
              {/* الفخ التسويقي يظهر بعد الفصل الثاني كفاصل استراتيجي */}
              {idx === 1 && (
                <div className="my-14 bg-gradient-to-r from-[#0b1120] to-[#071324] border border-cyan-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_40px_rgba(34,211,238,0.1)] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-blue-600"></div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 shrink-0 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full mb-1">
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3 className="heading-xeriv text-2xl font-black text-white">لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟</h3>
                      <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
                        نحن في XERIV نبني أنظمة ERP و POS متكاملة باستخدام أحدث التقنيات لعام 2026. أنظمة مصممة للعمل تحت الضغط وتتضمن أقوى محركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link to="/systems" className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] hover:scale-105">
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
        <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-400">التصنيفات:</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">XERIV Pulse 2026</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">AI Ecosystem</span>
          </div>
          <Link to="/auth" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors">
            <Hexagon size={16} /> انضم لمركز القيادة الموحد
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ArticleDetails;