import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard, Terminal, Activity, BookOpen, ShieldCheck,
  Settings, LogOut, Bell, Search, Hexagon, Zap, ArrowUpLeft,
  Clock, CheckCircle2, CreditCard, ChevronLeft, MonitorSmartphone, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import AccessibilityControls from '../components/AccessibilityControls';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [latestArticles, setLatestArticles] = useState([]);
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (res.data.success) setLatestArticles(res.data.data.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarLinks = [
    { id: 'overview', name: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
    { id: 'licenses', name: 'تراخيص الأنظمة (B2B)', icon: <Terminal size={18} /> },
    { id: 'reading', name: 'أحدث مقالات Pulse', icon: <Activity size={18} /> },
    { id: 'academy', name: 'الأكاديمية (قريباً)', icon: <BookOpen size={18} /> },
    { id: 'billing', name: 'الفواتير والاشتراكات', icon: <CreditCard size={18} /> },
    { id: 'settings', name: 'إعدادات الحساب', icon: <Settings size={18} /> },
  ];

  const licenses = user?.licenses || [];

  return (
    <div
      className={`fixed inset-0 flex overflow-hidden z-[100] font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      <aside
        className={`w-72 border-l flex flex-col relative z-20 shrink-0 transition-colors duration-300 ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-[0_0_40px_rgba(15,23,42,0.05)]'
            : 'bg-[#0b1120] border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.5)]'
        }`}
      >
        <div
          className={`h-20 flex items-center justify-between px-6 border-b ${
            isLight ? 'border-slate-200/80' : 'border-slate-800/80'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon
              size={24}
              className={`transition-colors ${
                isLight ? 'text-cyan-600 group-hover:text-cyan-500' : 'text-cyan-400 group-hover:text-cyan-300'
              }`}
              strokeWidth={1.5}
            />
            <span
              className={`text-xl font-black tracking-[0.2em] font-mono mt-1 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              XERIV
            </span>
          </Link>
          {(user?.role === 'admin' || user?.role === 'super-admin' || user?.role === 'superadmin') && (
            <Link
              to={user?.role === 'super-admin' || user?.role === 'superadmin' ? '/super-admin' : '/studio'}
              className={`text-[10px] font-black border px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                isLight
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              <ShieldAlert size={12} /> الإدارة
            </Link>
          )}
        </div>

        <div
          className={`p-6 border-b ${
            isLight ? 'border-slate-200/70 bg-slate-50/70' : 'border-slate-800/50 bg-slate-900/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-['Alexandria',sans-serif] font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.3)] border border-cyan-400/30">
              {user?.fullName?.charAt(0) || 'X'}
            </div>
            <div className="overflow-hidden">
              <h3
                className={`font-['Alexandria',sans-serif] font-bold text-sm truncate ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {user?.fullName}
              </h3>
              <p
                className={`text-xs font-mono mt-0.5 truncate ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                {user?.email}
              </p>
            </div>
          </div>
          <div
            className={`mt-4 border rounded-lg p-2.5 flex items-center justify-between ${
              isLight ? 'bg-white border-slate-200/90' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-[11px] font-bold ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span
              className={`font-mono text-xs font-bold ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {user?.exp || 100} EXP
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-400 uppercase mb-2">
            لوحة العميل
          </p>
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === link.id
                  ? isLight
                    ? 'bg-cyan-50 text-cyan-800 border border-cyan-200 shadow-xs'
                    : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner'
                  : isLight
                  ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && (
                <ChevronLeft size={16} className={isLight ? 'text-cyan-700' : 'text-cyan-500'} />
              )}
            </button>
          ))}
        </nav>

        <div className={`p-4 border-t ${isLight ? 'border-slate-200/80' : 'border-slate-800/80'}`}>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              isLight
                ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
                : 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300'
            }`}
          >
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 flex flex-col relative overflow-hidden ${
          isLight ? 'bg-[#F4F6FA]' : 'bg-[#030712]'
        }`}
      >
        <div
          className={`absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${
            isLight ? 'bg-cyan-400/10' : 'bg-cyan-900/10'
          }`}
        />

        <header
          className={`h-20 border-b backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0 ${
            isLight
              ? 'border-slate-200/90 bg-white/85'
              : 'border-slate-800/80 bg-[#0b1120]/50'
          }`}
        >
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ابحث في مساحتك الخاصة..."
                className={`w-full border rounded-full py-2.5 pr-11 pl-4 text-sm focus:outline-none transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
                    : 'bg-slate-900 border-slate-800 text-white focus:border-cyan-500/50'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AccessibilityControls />
            <div
              className={`hidden sm:flex items-center gap-2 border px-3 py-1.5 rounded-full ${
                isLight
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-emerald-500/10 border-emerald-500/20'
              }`}
            >
              <ShieldCheck
                size={14}
                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
              />
              <span
                className={`text-[11px] font-bold tracking-wider ${
                  isLight ? 'text-emerald-800' : 'text-emerald-300'
                }`}
              >
                حساب موثّق
              </span>
            </div>
            <button
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2
                    className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl font-black ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    أهلاً بك، {user?.fullName}
                  </h2>
                  <p className={`text-sm mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    ملخص تراخيصك البرمجية وآخر إصدارات مرصد XERIV Pulse.
                  </p>
                </div>
                <Link
                  to="/systems"
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-['Alexandria',sans-serif] font-bold text-sm transition-all flex items-center gap-2 w-fit shadow-sm"
                >
                  تصفح الأنظمة <ArrowUpLeft size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-cyan-50 text-cyan-700' : 'bg-cyan-500/10 text-cyan-400'
                      }`}
                    >
                      <Terminal size={20} />
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-1 rounded-md ${
                        isLight
                          ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                          : 'text-emerald-400 bg-emerald-500/10'
                      }`}
                    >
                      مُفعّل
                    </span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {licenses.length}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    تراخيص الأنظمة النشطة (B2B)
                  </p>
                </div>

                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-indigo-500/10 text-indigo-400'
                      }`}
                    >
                      <Activity size={20} />
                    </div>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {latestArticles.length}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    مقالات متاحة في Pulse
                  </p>
                </div>

                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      <Zap size={20} />
                    </div>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {user?.exp || 100}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    رصيد الخبرة (EXP)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                <div
                  className={`lg:col-span-7 border rounded-3xl p-6 flex flex-col transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.05)]'
                      : 'bg-[#0b1120]/80 border-slate-800 shadow-xl'
                  }`}
                >
                  <h3
                    className={`font-['Alexandria',sans-serif] text-lg font-black mb-6 flex items-center gap-2 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    <Terminal
                      className={isLight ? 'text-cyan-600' : 'text-cyan-400'}
                      size={20}
                    />{' '}
                    تراخيص الأنظمة الخاصة بي
                  </h3>

                  {licenses.length === 0 ? (
                    <div
                      className={`border border-dashed rounded-2xl p-8 text-center my-auto ${
                        isLight
                          ? 'bg-slate-50/80 border-slate-300'
                          : 'bg-slate-900/40 border-slate-800'
                      }`}
                    >
                      <p
                        className={`text-sm font-bold mb-3 ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        لا توجد تراخيص برمجية مرتبطة بحسابك حالياً.
                      </p>
                      <Link
                        to="/systems"
                        className={`text-xs font-black hover:underline ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        اطلب ترخيص نظام الآن ←
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {licenses.map((lic, idx) => (
                        <div
                          key={idx}
                          className={`border rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                            isLight
                              ? 'bg-slate-50 border-slate-200/90'
                              : 'bg-slate-900/50 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 border rounded-xl flex items-center justify-center ${
                                isLight
                                  ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                                  : 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400'
                              }`}
                            >
                              <MonitorSmartphone size={22} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4
                                  className={`heading-xeriv font-['Alexandria',sans-serif] font-black text-sm ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                  }`}
                                >
                                  {lic.systemName}
                                </h4>
                                <span
                                  className={`text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1 ${
                                    isLight
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-emerald-500/20 text-emerald-400'
                                  }`}
                                >
                                  <CheckCircle2 size={10} /> نشط
                                </span>
                              </div>
                              <p
                                className={`text-xs font-mono ${
                                  isLight ? 'text-slate-600' : 'text-slate-400'
                                }`}
                              >
                                {lic.licenseKey}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className={`lg:col-span-5 border rounded-3xl p-6 flex flex-col transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.05)]'
                      : 'bg-[#0b1120]/80 border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3
                      className={`font-['Alexandria',sans-serif] text-lg font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <Activity
                        className={isLight ? 'text-indigo-600' : 'text-indigo-400'}
                        size={20}
                      />{' '}
                      أحدث مقالات Pulse
                    </h3>
                    <Link
                      to="/pulse"
                      className={`text-xs font-bold transition-colors ${
                        isLight
                          ? 'text-indigo-700 hover:text-indigo-600'
                          : 'text-indigo-400 hover:text-indigo-300'
                      }`}
                    >
                      المرصد ➔
                    </Link>
                  </div>

                  <div className="space-y-3 flex-1">
                    {latestArticles.length === 0 ? (
                      <p className="text-xs text-slate-500">لا توجد مقالات منشورة بعد.</p>
                    ) : (
                      latestArticles.map((art) => (
                        <Link
                          key={art._id}
                          to={`/article/${art._id}`}
                          className={`block border p-4 rounded-2xl transition-all ${
                            isLight
                              ? 'bg-slate-50 hover:bg-slate-100/90 border-slate-200/80'
                              : 'bg-slate-900 hover:bg-slate-800 border-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1">
                            <Clock size={12} /> {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                          </div>
                          <h4
                            className={`text-sm font-bold line-clamp-2 ${
                              isLight ? 'text-slate-800' : 'text-slate-200'
                            }`}
                          >
                            {art.articleTitle}
                          </h4>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'overview' && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in-up mt-20">
              <Hexagon
                size={64}
                className={isLight ? 'text-slate-300 mb-6' : 'text-slate-700 mb-6'}
                strokeWidth={1}
              />
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl font-black mb-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                قسم {sidebarLinks.find((l) => l.id === activeTab)?.name}
              </h2>
              <p className={`max-w-md ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                يمكنك إدارة كافة بياناتك الأساسية من تبويب النظرة العامة حالياً.
              </p>
<button
                onClick={() => setActiveTab('overview')}
                className={`mt-8 border px-6 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  isLight
                    ? 'bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-600 hover:text-white'
                    : 'bg-cyan-600/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-600 hover:text-white'
                }`}
              >
                العودة للنظرة العامة
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;