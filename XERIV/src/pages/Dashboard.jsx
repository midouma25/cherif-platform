import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard, Terminal, Activity, BookOpen, ShieldCheck,
  Settings, LogOut, Bell, Search, Hexagon, Zap, ArrowUpLeft,
  Clock, CheckCircle2, CreditCard, ChevronLeft, MonitorSmartphone, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [latestArticles, setLatestArticles] = useState([]);
  const { user, logout } = useAuth();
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
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      <aside className="w-72 bg-[#0b1120] border-l border-slate-800/80 flex flex-col relative z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)] shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon size={24} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono mt-1">XERIV</span>
          </Link>
          {(user?.role === 'admin' || user?.role === 'super-admin' || user?.role === 'superadmin') && (
            <Link
              to={user?.role === 'super-admin' || user?.role === 'superadmin' ? '/super-admin' : '/studio'}
              className="text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1"
            >
              <ShieldAlert size={12} /> الإدارة
            </Link>
          )}
        </div>

        <div className="p-6 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.4)] border border-cyan-400/30">
              {user?.fullName?.charAt(0) || 'X'}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-xs text-cyan-400 font-mono mt-0.5 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span className="font-mono text-white text-xs">{user?.exp || 100} EXP</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">لوحة العميل</p>
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === link.id
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && <ChevronLeft size={16} className="text-cyan-500" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#030712]">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        <header className="h-20 border-b border-slate-800/80 bg-[#0b1120]/50 backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="text"
                placeholder="ابحث في مساحتك الخاصة..."
                className="w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-300 tracking-wider">حساب موثّق</span>
            </div>
            <button className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="heading-xeriv text-3xl font-black text-white">أهلاً بك، {user?.fullName}</h2>
                  <p className="text-sm text-slate-400 mt-2">ملخص تراخيصك البرمجية وآخر إصدارات مرصد XERIV Pulse.</p>
                </div>
                <Link to="/systems" className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 w-fit">
                  تصفح الأنظمة <ArrowUpLeft size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400"><Terminal size={20} /></div>
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">مُفعّل</span>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{licenses.length}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">تراخيص الأنظمة النشطة (B2B)</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400"><Activity size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{latestArticles.length}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">مقالات متاحة في Pulse</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{user?.exp || 100}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">رصيد الخبرة (EXP)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                <div className="lg:col-span-7 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2">
                    <Terminal className="text-cyan-400" size={20} /> تراخيص الأنظمة الخاصة بي
                  </h3>

                  {licenses.length === 0 ? (
                    <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-8 text-center my-auto">
                      <p className="text-slate-400 text-sm font-bold mb-3">لا توجد تراخيص برمجية مرتبطة بحسابك حالياً.</p>
                      <Link to="/systems" className="text-xs font-black text-cyan-400 hover:underline">اطلب ترخيص نظام الآن ←</Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {licenses.map((lic, idx) => (
                        <div key={idx} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-400">
                              <MonitorSmartphone size={22} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="heading-xeriv font-black text-white text-sm">{lic.systemName}</h4>
                                <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded flex items-center gap-1">
                                  <CheckCircle2 size={10} /> نشط
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 font-mono">{lic.licenseKey}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Activity className="text-indigo-400" size={20} /> أحدث مقالات Pulse
                    </h3>
                    <Link to="/pulse" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">المرصد ➔</Link>
                  </div>

                  <div className="space-y-3 flex-1">
                    {latestArticles.length === 0 ? (
                      <p className="text-xs text-slate-500">لا توجد مقالات منشورة بعد.</p>
                    ) : (
                      latestArticles.map((art) => (
                        <Link key={art._id} to={`/article/${art._id}`} className="block bg-slate-900 hover:bg-slate-800 border border-slate-800/80 p-4 rounded-2xl transition-all">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1">
                            <Clock size={12} /> {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                          </div>
                          <h4 className="text-sm font-bold text-slate-200 line-clamp-2">{art.articleTitle}</h4>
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
              <Hexagon size={64} className="text-slate-700 mb-6" strokeWidth={1} />
              <h2 className="heading-xeriv text-3xl font-black text-white mb-2">قسم {sidebarLinks.find((l) => l.id === activeTab)?.name}</h2>
              <p className="text-slate-400 max-w-md">يمكنك إدارة كافة بياناتك الأساسية من تبويب النظرة العامة حالياً.</p>
              <button onClick={() => setActiveTab('overview')} className="mt-8 bg-cyan-600/10 text-cyan-400 border border-cyan-500/30 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-cyan-600 hover:text-white transition-all">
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