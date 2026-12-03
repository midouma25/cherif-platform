import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap, Clock, ArrowUpLeft, Layers, Sparkles,
  Loader2, Briefcase, Terminal, Award
} from 'lucide-react';

const Forge = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/articles/latest?contentType=crash_course');
        if (res.data.success) {
          const crashCourses = (res.data.data || []).filter(
            (item) =>
              item.contentType === 'crash_course' ||
              item.studioType === 'business_saas' ||
              item.studioType === 'roadmap_steps'
          );
          setCourses(crashCourses);
        }
      } catch (error) {
        console.error('Error fetching crash courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((c) => {
    if (activeTrack === 'all') return true;
    return c.studioType === activeTrack;
  });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden" dir="rtl">
      <div className="absolute top-20 right-10 w-[450px] h-[450px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto space-y-14 relative z-10">
        {/* ترويسة الأكاديمية */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-amber-400">
              <GraduationCap size={15} />
              <span>XERIV Forge — Engineering Crash Courses</span>
            </div>
            <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
              أكاديمية <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400">البناء المعماري.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              كراش كورسات تطبيقية مكثفة بأسلوب مهندسي وادي السيليكون. كل كورس هنا هو معمل تنفيذي متكامل بالأكواد الجاهزة، مصفوفات العائد، وخطوات الإطلاق الفعلية.
            </p>
          </div>

          {/* أزرار تصفية المسارات */}
          <div className="flex flex-wrap gap-2 bg-[#0b1120] border border-slate-800 p-2 rounded-2xl shrink-0">
            <button
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeTrack === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas' ? 'bg-yellow-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} /> هندسة الأرباح والـ SaaS
            </button>
            <button
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={14} /> خرائط التنفيذ التقنية
            </button>
          </div>
        </div>

        {/* شبكة الكراش كورسات */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-amber-400">
            <Loader2 size={44} className="animate-spin" />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <GraduationCap size={48} className="mx-auto text-amber-400/60" />
            <h3 className="text-xl font-black text-white">لا توجد كراش كورسات في هذا المسار بعد</h3>
            <p className="text-sm text-slate-400">استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course) => {
              const bp = course.courseBlueprint || {};
              const isSaas = course.studioType === 'business_saas';
              const modulesCount = bp.modules?.length || Math.max(1, (course.sections?.length || 2) - 2);

              return (
                <Link
                  key={course._id}
                  to={`/forge/${course._id}`}
                  className="group bg-[#0b1120] border border-slate-800 hover:border-amber-500/50 rounded-3xl p-7 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_40px_rgba(245,158,11,0.12)] relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-44 h-44 bg-amber-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/15 transition-all"></div>

                  <div className="space-y-5 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-black px-3 py-1 rounded-full border ${
                          isSaas
                            ? 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {isSaas ? <Briefcase size={12} /> : <Terminal size={12} />}
                        {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
                      </span>

                      <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-400 transition-all">
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h2 className="heading-xeriv text-xl font-black text-white leading-snug group-hover:text-amber-200 transition-colors">
                        {bp.courseTitle || course.articleTitle}
                      </h2>
                      <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                        {bp.courseSubtitle || course.articleExcerpt}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-800/80 space-y-4 relative z-10">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-cyan-400" /> {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 text-slate-300 font-bold">
                        <Award size={13} className="text-amber-400" /> {bp.difficulty || 'مستوى تطبيقي متقدم'}
                      </span>
                      <span>بواسطة {course.authorName || 'XERIV Forge'}</span>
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

export default Forge;