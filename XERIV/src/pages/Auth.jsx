// src/pages/Auth.jsx
import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  Zap,
  AlertCircle,
  Eye,
  EyeOff,
  Radio
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import XerivDynamicSlot from '../components/XerivDynamicSlot';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const getHomeRouteByRole = (role) => {
  if (role === 'superadmin') return '/super-admin';
  if (role === 'admin') return '/studio';
  return '/dashboard';
};

const GoogleBrandIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.69h6.445c-.28 1.49-1.125 2.755-2.395 3.605v2.995h3.875c2.265-2.085 3.565-5.155 3.565-8.815Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.955-1.075 7.94-2.91l-3.875-2.995c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.09C3.255 21.31 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.285 14.3c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3V6.61H1.28A11.98 11.98 0 0 0 0 12c0 1.935.465 3.765 1.28 5.39l4.005-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.755c1.76 0 3.34.605 4.585 1.795l3.435-3.435C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.69 1.28 6.61l4.005 3.09c.945-2.835 3.59-4.945 6.715-4.945Z"
    />
  </svg>
);

const CustomGoogleAuthButton = ({ isLight, isLogin, isLoading, onSuccessToken, onError }) => {
  const triggerGooglePopup = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      if (tokenResponse?.access_token) {
        onSuccessToken(tokenResponse.access_token);
      } else {
        onError('لم يتم استلام رمز الوصول من Google.');
      }
    },
    onError: () => {
      onError('تعذر إتمام المصادقة عبر Google أو تم إغلاق النافذة.');
    }
  });

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={() => triggerGooglePopup()}
      className={`group relative w-full py-3.5 px-5 rounded-xl border font-['Alexandria',sans-serif] font-bold text-sm transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] ${
        isLight
          ? 'bg-white/95 hover:bg-white text-slate-800 border-slate-300/90 hover:border-cyan-500/60 shadow-[0_4px_16px_rgba(15,23,42,0.06)] hover:shadow-[0_10px_26px_rgba(8,145,178,0.14)]'
          : 'bg-slate-900/85 hover:bg-slate-800/95 text-slate-100 border-slate-700/80 hover:border-cyan-400/50 shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_0_24px_rgba(34,211,238,0.14)]'
      }`}
    >
      <span className="transition-transform duration-200 group-hover:scale-105">
        <GoogleBrandIcon />
      </span>
      <span className="tracking-tight">
        {isLogin ? 'المتابعة باستخدام Google' : 'التسجيل السريع عبر Google'}
      </span>
    </button>
  );
};

const AuthAmbientFallback = ({ isLight }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
    <div
      className={`absolute inset-0 ${isLight ? 'opacity-65' : 'opacity-[0.16]'}`}
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(8,145,178,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.08) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
        backgroundSize: '44px 44px'
      }}
    />
    <div
      className={`absolute -top-24 right-0 w-[540px] h-[540px] rounded-full blur-[130px] ${
        isLight ? 'bg-cyan-400/20' : 'bg-cyan-900/25'
      }`}
    />
    <div
      className={`absolute -bottom-24 left-0 w-[540px] h-[540px] rounded-full blur-[130px] ${
        isLight ? 'bg-indigo-400/20' : 'bg-indigo-900/25'
      }`}
    />
  </div>
);

const AuthContent = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, login, register, loginWithGoogle } = useAuth();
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

  const handleGoogleSuccessToken = async (googleToken) => {
    if (isLoading) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      if (typeof loginWithGoogle === 'function') {
        const loggedUser = await loginWithGoogle(googleToken);
        navigate(getHomeRouteByRole(loggedUser?.role), { replace: true });
      } else {
        const res = await axios.post(`${API_BASE_URL}/api/auth/google`, {
          credential: googleToken
        });
        if (res.data?.token) {
          localStorage.setItem('xeriv_token', res.data.token);
          window.location.href = getHomeRouteByRole(res.data?.user?.role);
        }
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'تعذر إتمام تسجيل الدخول عبر Google.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-5 sm:p-8 pt-28 pb-12 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-800' : 'bg-[#030712] text-slate-100'
      }`}
      dir="rtl"
    >
      {/* الفيديو الخلفي الحي */}
      <XerivDynamicSlot
        slotId="auth_hero"
        variant="background"
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-700 ${
          isLight
            ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
            : 'opacity-92 contrast-[1.08] saturate-[1.12]'
        }`}
        fallback={<AuthAmbientFallback isLight={isLight} />}
      />

      {/* أقنعة الحواف في الوضع الليلي فقط */}
      {!isLight && (
        <>
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/75 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030712]/90 via-[#030712]/45 to-transparent pointer-events-none" />
        </>
      )}

      {/* البطاقة الرئيسية الزجاجية */}
      <div
        className={`w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 backdrop-blur-2xl border rounded-[2rem] overflow-hidden relative z-10 animate-fade-in-up transition-all duration-300 ${
          isLight
            ? 'bg-white/85 border-white/95 ring-1 ring-inset ring-white shadow-[0_28px_80px_rgba(15,23,42,0.16)]'
            : 'bg-[#050A15]/68 border-cyan-400/20 shadow-[0_30px_90px_rgba(0,0,0,0.82)]'
        }`}
      >
        {/* خط إضاءة علوي رفيع */}
        <div
          className={`absolute top-0 inset-x-12 h-[1px] bg-gradient-to-r from-transparent ${
            isLight ? 'via-cyan-500/60' : 'via-cyan-400/60'
          } to-transparent pointer-events-none`}
        />

        {/* القسم الأيمن: الهوية والمزايا الأمنية */}
        <div
          className={`lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-l ${
            isLight ? 'border-slate-200/75 bg-white/60' : 'border-white/10 bg-[#050A15]/35'
          }`}
        >
          <div>
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-mono font-bold mb-8 ${
                isLight
                  ? 'bg-cyan-50/95 border-cyan-200 text-cyan-800'
                  : 'bg-cyan-500/10 border-cyan-400/25 text-cyan-300'
              }`}
            >
              <Radio size={13} className="animate-pulse text-emerald-500" />
              <span>SOVEREIGN ACCESS // RBAC GATEWAY</span>
            </div>

            <h1
              className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl sm:text-4xl font-black leading-[1.22] mb-5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              مرحباً بك في <br />
              <span
                className={`text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight ? 'from-cyan-600 to-indigo-600' : 'from-cyan-300 via-cyan-400 to-indigo-400'
                }`}
              >
                مركز القيادة الموحد.
              </span>
            </h1>

            <p
              className={`text-sm leading-relaxed mb-8 ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              بوابة مصادقة ذكية توجّهك تلقائياً حسب صلاحياتك: مساحة العملاء، استوديو المهندسين والناشرين، أو القيادة السيادية.
            </p>
          </div>

          <div className="space-y-3.5">
            <div
              className={`flex items-center gap-3.5 text-xs sm:text-sm font-medium p-4 rounded-2xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-white/90 border-slate-200/85'
                  : 'text-slate-200 bg-[#030712]/55 border-white/10'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-emerald-50 text-emerald-600' : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <ShieldCheck size={19} />
              </div>
              <span>تشفير كامل وعزل صارم للصلاحيات (RBAC).</span>
            </div>

            <div
              className={`flex items-center gap-3.5 text-xs sm:text-sm font-medium p-4 rounded-2xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-white/90 border-slate-200/85'
                  : 'text-slate-200 bg-[#030712]/55 border-white/10'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-amber-50 text-amber-600' : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                <Zap size={19} />
              </div>
              <span>وصول فوري لتراخيص الأنظمة ومنظومة النشر.</span>
            </div>
          </div>
        </div>

        {/* القسم الأيسر: نموذج الدخول والتسجيل */}
        <div
          className={`lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center ${
            isLight ? 'bg-[#F8FAFC]/80' : 'bg-[#030712]/60'
          }`}
        >
          {/* مبدّل الوضع: تسجيل الدخول / حساب جديد */}
          <div
            className={`flex border p-1.5 rounded-2xl mb-8 relative ${
              isLight
                ? 'bg-slate-200/75 border-slate-300/70'
                : 'bg-slate-900/80 border-slate-800/90'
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
                  : 'text-slate-400 hover:text-slate-200'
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
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              حساب جديد
            </button>
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] border rounded-xl transition-all duration-300 ease-out ${
                isLight
                  ? 'bg-white border-slate-200 shadow-sm'
                  : 'bg-slate-800/95 border-cyan-500/30 shadow-md'
              }`}
              style={{ transform: isLogin ? 'translateX(0)' : 'translateX(-100%)', right: '6px' }}
            />
          </div>

          {errorMsg && (
            <div
              className={`mb-6 border text-xs font-bold p-3.5 rounded-xl flex items-center gap-2.5 ${
                isLight
                  ? 'bg-rose-50/95 border-rose-200 text-rose-700'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
              }`}
            >
              <AlertCircle
                size={16}
                className={`shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`}
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up">
                <label
                  className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  الاسم الكامل
                </label>
                <div className="relative group">
                  <User
                    className={`absolute right-4 top-3.5 transition-colors ${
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
                    className={`w-full border rounded-xl py-3.5 pr-12 pl-4 text-sm focus:outline-none focus:ring-2 transition-all ${
                      isLight
                        ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                        : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                    }`}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                البريد الإلكتروني
              </label>
              <div className="relative group">
                <Mail
                  className={`absolute right-4 top-3.5 transition-colors ${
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
                  className={`w-full border rounded-xl py-3.5 pl-4 pr-12 text-sm text-left focus:outline-none focus:ring-2 transition-all ${
                    isLight
                      ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                  }`}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                كلمة المرور
              </label>
              <div className="relative group">
                <Lock
                  className={`absolute right-4 top-3.5 transition-colors ${
                    isLight
                      ? 'text-slate-400 group-focus-within:text-cyan-600'
                      : 'text-slate-500 group-focus-within:text-cyan-400'
                  }`}
                  size={18}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  dir="ltr"
                  placeholder="••••••••"
                  className={`w-full border rounded-xl py-3.5 pl-11 pr-12 text-sm text-left focus:outline-none focus:ring-2 transition-all ${
                    showPassword ? '' : 'tracking-widest'
                  } ${
                    isLight
                      ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                  }`}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className={`absolute left-3.5 top-3.5 transition-colors cursor-pointer ${
                    isLight
                      ? 'text-slate-400 hover:text-slate-700'
                      : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              disabled={isLoading}
              type="submit"
              className="w-full bg-gradient-to-l from-cyan-500 via-cyan-600 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-['Alexandria',sans-serif] font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_12px_30px_rgba(8,145,178,0.32)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]"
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

          {/* قسم تسجيل الدخول / التسجيل عبر Google */}
          {GOOGLE_CLIENT_ID && (
            <div className="mt-6">
              <div className="flex items-center gap-3.5 mb-5">
                <div
                  className={`h-[1px] flex-1 bg-gradient-to-l from-transparent ${
                    isLight ? 'via-slate-300 to-slate-300/60' : 'via-slate-700/90 to-slate-800/40'
                  }`}
                />
                <span
                  className={`text-[11px] font-semibold tracking-wide whitespace-nowrap select-none ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  أو المتابعة السريعة
                </span>
                <div
                  className={`h-[1px] flex-1 bg-gradient-to-r from-transparent ${
                    isLight ? 'via-slate-300 to-slate-300/60' : 'via-slate-700/90 to-slate-800/40'
                  }`}
                />
              </div>

              <CustomGoogleAuthButton
                isLight={isLight}
                isLogin={isLogin}
                isLoading={isLoading}
                onSuccessToken={handleGoogleSuccessToken}
                onError={setErrorMsg}
              />
            </div>
          )}

          <div className="mt-7 text-center">
            <Link
              to="/"
              className={`text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                isLight ? 'text-slate-500 hover:text-cyan-700' : 'text-slate-400 hover:text-cyan-300'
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

const Auth = () => {
  if (!GOOGLE_CLIENT_ID) {
    return <AuthContent />;
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthContent />
    </GoogleOAuthProvider>
  );
};

export default Auth;