import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  Clock,
  ArrowUpLeft,
  Layers,
  Loader2,
  Briefcase,
  Terminal,
  Award,
  Search
} from 'lucide-react';
import XerivPageHero from '../components/XerivPageHero';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const MEDIA_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveCourseCover = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  return `${MEDIA_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CourseCardVisual = ({ course, bp, isSaas, modulesCount }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = resolveCourseCover(bp.coverImage || course.coverImage || course.heroImage);

  if (coverUrl && !imgFailed) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.08] bg-[#04070F]">
        <img
          src={coverUrl}
          alt={bp.courseTitle || course.articleTitle}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080E1C] via-transparent to-transparent opacity-80" />
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full backdrop-blur-md border ${
            isSaas
              ? 'bg-amber-950/85 text-amber-300 border-amber-500/40'
              : 'bg-emerald-950/85 text-emerald-300 border-emerald-500/40'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.07] bg-gradient-to-br from-[#0B1222] via-[#060B16] to-[#03060D] p-4 flex flex-col justify-between select-none">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: isSaas
            ? 'linear-gradient(to right, rgba(245,158,11,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.16) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full border ${
            isSaas
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>

        <span
          dir="ltr"
          className="text-[10px] font-mono text-slate-400 bg-slate-950/80 border border-white/10 px-2 py-0.5 rounded-md"
        >
          {modulesCount} MODULES
        </span>
      </div>

      <div
        className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-white/[0.06]"
        dir="ltr"
      >
        <span>XERIV // BLUEPRINT_LAB</span>
        <span className={isSaas ? 'text-amber-400' : 'text-emerald-400'}>● PRODUCTION READY</span>
      </div>
    </div>
  );
};

const Forge = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest?contentType=crash_course`);
        if (res.data?.success) {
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

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesTrack = activeTrack === 'all' || c.studioType === activeTrack;
      if (!matchesTrack) return false;
      if (!q) return true;

      const bp = c.courseBlueprint || {};
      const haystack = [
        bp.courseTitle,
        bp.courseSubtitle,
        c.articleTitle,
        c.articleExcerpt,
        c.authorName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [courses, activeTrack, searchQuery]);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 relative overflow-hidden" dir="rtl">
      {/* ========================================= */}
      {/* 1. الواجهة السينمائية لأكاديمية Forge      */}
      {/* ========================================= */}
      <XerivPageHero
        slotId="forge_hero"
        accent="amber"
        badge="XERIV FORGE // ENGINEERING CRASH COURSES"
        titleLine1="أكاديمية البناء المعماري،"
        titleLine2="ومختبر إطلاق المنتجات."
        description="كراش كورسات تطبيقية مكثفة بأسلوب مهندسي وادي السيليكون. كل كورس هنا هو معمل تنفيذي متكامل بالأكواد الجاهزة، مصفوفات العائد، وخطوات الإطلاق الفعلية."
        primaryAction={{
          label: 'تصفح المختبرات التطبيقية',
          onClick: () =>
            document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' }),
          icon: 'down'
        }}
        secondaryAction={{
          label: 'المسارات التفاعلية (Decks)',
          to: '/decks'
        }}
        telemetry={[
          {
            label: 'Active Labs',
            value: String(courses.length).padStart(2, '0'),
            sublabel: 'معمل تطبيقي وكراش كورس متاح',
            accent: 'amber'
          },
          {
            label: 'Build Standard',
            value: 'PROD',
            sublabel: 'أكواد إنتاجية قابلة للنشر الفوري',
            accent: 'emerald'
          },
          {
            label: 'Specialized Tracks',
            value: '02',
            sublabel: 'هندسة الأرباح SaaS وخرائط التنفيذ',
            accent: 'cyan'
          },
          {
            label: 'Execution Speed',
            value: '10X',
            sublabel: 'اختصار أسابيع التطوير إلى ساعات',
            accent: 'indigo'
          }
        ]}
      />

      {/* ========================================= */}
      {/* 2. مساحة الكراش كورسات والفلاتر           */}
      {/* ========================================= */}
      <div
        id="forge-labs"
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-12 relative z-10 border-t border-white/[0.06]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2 bg-[#080E1C] border border-white/[0.08] p-2 rounded-2xl w-fit">
            <button
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeTrack === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} />
              <span>هندسة الأرباح والـ SaaS</span>
            </button>
            <button
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps'
                  ? 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={14} />
              <span>خرائط التنفيذ التقنية</span>
            </button>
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
              placeholder="ابحث عن كورس أو تقنية..."
              className="w-full bg-[#080E1C] border border-slate-800 focus:border-amber-400/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-24 text-amber-400 gap-3">
            <Loader2 size={44} className="animate-spin" />
            <span className="text-xs font-mono text-slate-400">LOADING_FORGE_LABS...</span>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-[#080E1C] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <GraduationCap size={48} className="mx-auto text-amber-400/60" />
            <h3 className="text-xl font-black text-white">لا توجد كراش كورسات مطابقة حالياً</h3>
            <p className="text-sm text-slate-400">
              استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course) => {
              const bp = course.courseBlueprint || {};
              const isSaas = course.studioType === 'business_saas';
              const modulesCount =
                bp.modules?.length || Math.max(1, (course.sections?.length || 2) - 2);

              return (
                <Link
                  key={course._id}
                  to={`/forge/${course._id}`}
                  className="group bg-[#080E1C] border border-white/[0.08] hover:border-amber-400/50 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)] hover:-translate-y-1 relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="space-y-5 relative z-10">
                    <CourseCardVisual
                      course={course}
                      bp={bp}
                      isSaas={isSaas}
                      modulesCount={modulesCount}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <h2 className="heading-xeriv text-xl font-black text-white leading-snug group-hover:text-amber-200 transition-colors line-clamp-2">
                        {bp.courseTitle || course.articleTitle}
                      </h2>

                      <div className="w-9 h-9 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300 transition-all shrink-0">
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                      {bp.courseSubtitle || course.articleExcerpt}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-slate-800/80 space-y-3.5 relative z-10">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-cyan-400" />{' '}
                        {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 text-slate-300 font-bold">
                        <Award size={13} className="text-amber-400" />{' '}
                        {bp.difficulty || 'مستوى تطبيقي متقدم'}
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