import React, { useState, useEffect } from 'react';
import {
  Hexagon,
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  Zap,
  AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import AccessibilityControls from '../components/AccessibilityControls';

const getHomeRouteByRole = (role) => {
  if (role === 'superadmin') return '/super-admin';
  if (role === 'admin') return '/studio';
  return '/dashboard';
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, login, register } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(getHomeRouteByRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setErrorMsg('');

    const cleanEmail = formData.email.trim();
    const cleanName = formData.name.trim();

    try {
      const loggedUser = isLogin
        ? await login(cleanEmail, formData.password)
        : await register(cleanName, cleanEmail, formData.password);

      navigate(getHomeRouteByRole(loggedUser?.role), { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'تعذر الاتصال بسيرفر المصادقة (تأكد من تشغيل الخادم على المنفذ 5001).'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#030712] text-slate-100'
      }`}
      dir="rtl"
    >
      {/* أداة التحكم السريع بالوضع المضيء/المظلم وحجم الخط */}
      <div className="fixed top-5 left-5 z-50">
        <AccessibilityControls />
      </div>

      {/* منفذ خلفية ديناميكي اختياري مربوط بـ AutoFactory بدون أي روابط خارجية معطوبة */}
      <XerivDynamicSlot
        slotId="auth_hero"
        variant="background"
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
          isLight ? 'opacity-10 mix-blend-multiply' : 'opacity-25 mix-blend-screen'
        }`}
      />

      {/* شبكة هندسية خلفية وتوهج لوني */}
      <div
        className={`absolute inset-0 pointer-events-none ${isLight ? 'opacity-60' : 'opacity-[0.14]'}`}
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(8,145,178,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.08) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
          backgroundSize: '44px 44px'
        }}
      />
      <div
        className={`absolute inset-0 pointer-events-none ${
          isLight ? 'bg-[#F4F6FA]/65' : 'bg-[#030712]/75'
        }`}
      />
      <div
        className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${
          isLight ? 'bg-cyan-400/15' : 'bg-cyan-900/20'
        }`}
      />
      <div
        className={`absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${
          isLight ? 'bg-indigo-400/15' : 'bg-indigo-900/20'
        }`}
      />

      <div
        className={`w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 backdrop-blur-3xl border rounded-[2rem] overflow-hidden relative z-10 animate-fade-in-up transition-all duration-300 ${
          isLight
            ? 'bg-white/95 border-slate-200/90 shadow-[0_20px_60px_rgba(15,23,42,0.08)]'
            : 'bg-[#0b1120]/70 border-slate-800/80 shadow-[0_0_50px_rgba(8,145,178,0.15)]'
        }`}
      >
        {/* القسم الأيمن: الهوية والمزايا */}
        <div
          className={`p-10 md:p-14 flex flex-col justify-center relative overflow-hidden border-b md:border-b-0 md:border-l ${
            isLight ? 'border-slate-200/80 bg-white' : 'border-slate-800/50'
          }`}
        >
          <Link to="/" className="inline-flex items-center gap-2 mb-10 group w-fit relative z-10">
            <Hexagon
              size={28}
              className={`transition-colors ${
                isLight ? 'text-cyan-600 group-hover:text-cyan-500' : 'text-cyan-400 group-hover:text-cyan-300'
              }`}
              strokeWidth={1.5}
            />
            <span
              className={`text-xl font-black tracking-[0.2em] font-mono ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              XERIV
            </span>
          </Link>

          <h2
            className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl md:text-4xl font-black leading-tight mb-6 relative z-10 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            مرحباً بك في <br />
            <span
              className={`text-transparent bg-clip-text bg-gradient-to-r ${
                isLight ? 'from-cyan-600 to-indigo-600' : 'from-cyan-400 to-indigo-400'
              }`}
            >
              مركز القيادة الموحد.
            </span>
          </h2>

          <p
            className={`text-sm leading-relaxed mb-8 relative z-10 ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            بوابة دخول ذكية تتعرف على صلاحياتك تلقائياً: مساحة العملاء، استوديو المهندسين والناشرين، أو القيادة السيادية.
          </p>

          <div className="space-y-4 relative z-10">
            <div
              className={`flex items-center gap-3 text-sm font-medium p-4 rounded-xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-slate-50/90 border-slate-200/80'
                  : 'text-slate-300 bg-slate-900/40 border-slate-800/50'
              }`}
            >
              <ShieldCheck
                className={`shrink-0 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`}
                size={20}
              />
              <span>تشفير كامل وعزل صارم للصلاحيات (RBAC).</span>
            </div>
            <div
              className={`flex items-center gap-3 text-sm font-medium p-4 rounded-xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-slate-50/90 border-slate-200/80'
                  : 'text-slate-300 bg-slate-900/40 border-slate-800/50'
              }`}
            >
              <Zap
                className={`shrink-0 ${isLight ? 'text-amber-600' : 'text-amber-400'}`}
                size={20}
              />
              <span>وصول فوري لتراخيص الأنظمة ومنظومة النشر.</span>
            </div>
          </div>
        </div>

        {/* القسم الأيسر: نموذج الدخول والتسجيل */}
        <div
          className={`p-10 md:p-14 flex flex-col justify-center ${
            isLight ? 'bg-[#F8FAFC]' : 'bg-[#050810]/85'
          }`}
        >
          <div
            className={`flex border p-1.5 rounded-2xl mb-8 relative ${
              isLight ? 'bg-slate-200/70 border-slate-300/70' : 'bg-slate-900/80 border-slate-800/80'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setErrorMsg('');
              }}
              className={`flex-1 py-3 rounded-xl text-sm font-['Alexandria',sans-serif] font-black transition-all z-10 cursor-pointer ${
                isLogin
                  ? isLight
                    ? 'text-slate-900'
                    : 'text-white'
                  : isLight
                  ? 'text-slate-500 hover:text-slate-800'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setErrorMsg('');
              }}
              className={`flex-1 py-3 rounded-xl text-sm font-['Alexandria',sans-serif] font-black transition-all z-10 cursor-pointer ${
                !isLogin
                  ? isLight
                    ? 'text-slate-900'
                    : 'text-white'
                  : isLight
                  ? 'text-slate-500 hover:text-slate-800'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              حساب جديد
            </button>
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] border rounded-xl transition-all duration-300 ease-in-out ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-slate-800 border-slate-700/50 shadow-md'
              }`}
              style={{ transform: isLogin ? 'translateX(0)' : 'translateX(-100%)', right: '6px' }}
            />
          </div>

          {errorMsg && (
            <div
              className={`mb-6 border text-xs font-bold p-3.5 rounded-xl flex items-center gap-2 ${
                isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <AlertCircle
                size={16}
                className={`shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`}
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 flex flex-col items-center">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up w-full max-w-sm">
                <label
                  className={`text-[11px] font-black tracking-wider uppercase w-full text-right block ${
                    isLight ? 'text-slate-600' : 'text-slate-500'
                  }`}
                >
                  الاسم الكامل
                </label>
                <div className="relative group w-full">
                  <User
                    className={`absolute right-4 top-4 transition-colors ${
                      isLight
                        ? 'text-slate-400 group-focus-within:text-cyan-600'
                        : 'text-slate-500 group-focus-within:text-cyan-400'
                    }`}
                    size={18}
                  />
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    placeholder="مثال: أحمد عبد الله"
                    className={`w-full border rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:ring-2 transition-all ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                        : 'bg-slate-900/60 border-slate-800/80 text-white placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/50'
                    }`}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 w-full max-w-sm">
              <label
                className={`text-[11px] font-black tracking-wider uppercase w-full text-right block ${
                  isLight ? 'text-slate-600' : 'text-slate-500'
                }`}
              >
                البريد الإلكتروني
              </label>
              <div className="relative group w-full">
                <Mail
                  className={`absolute right-4 top-4 transition-colors ${
                    isLight
                      ? 'text-slate-400 group-focus-within:text-cyan-600'
                      : 'text-slate-500 group-focus-within:text-cyan-400'
                  }`}
                  size={18}
                />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  dir="ltr"
                  placeholder="name@company.com"
                  className={`w-full border rounded-xl py-3.5 pl-4 pr-12 text-left focus:outline-none focus:ring-2 transition-all ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/60 border-slate-800/80 text-white placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/50'
                  }`}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5 w-full max-w-sm">
              <label
                className={`text-[11px] font-black tracking-wider uppercase w-full text-right block ${
                  isLight ? 'text-slate-600' : 'text-slate-500'
                }`}
              >
                كلمة المرور
              </label>
              <div className="relative group w-full">
                <Lock
                  className={`absolute right-4 top-4 transition-colors ${
                    isLight
                      ? 'text-slate-400 group-focus-within:text-cyan-600'
                      : 'text-slate-500 group-focus-within:text-cyan-400'
                  }`}
                  size={18}
                />
                <input
                  type="password"
                  name="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  dir="ltr"
                  placeholder="••••••••"
                  className={`w-full border rounded-xl py-3.5 pl-4 pr-12 text-left focus:outline-none focus:ring-2 transition-all tracking-widest ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/60 border-slate-800/80 text-white placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/50'
                  }`}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              disabled={isLoading}
              type="submit"
              className="w-full max-w-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-['Alexandria',sans-serif] font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_10px_25px_rgba(8,145,178,0.28)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  جاري المصادقة...
                </span>
              ) : isLogin ? (
                <>
                  الدخول للنظام <LogIn size={18} className="transform scale-x-[-1]" />
                </>
              ) : (
                <>
                  إنشاء حسابي الموحد <UserPlus size={18} className="transform scale-x-[-1]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className={`text-xs font-bold transition-colors inline-flex items-center justify-center gap-1 ${
                isLight ? 'text-slate-500 hover:text-cyan-700' : 'text-slate-500 hover:text-white'
              }`}
            >
              <ArrowRight size={14} /> العودة للصفحة الرئيسية
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;

