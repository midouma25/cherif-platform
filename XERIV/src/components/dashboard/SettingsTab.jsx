import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  User,
  Building2,
  Mail,
  ShieldCheck,
  Shield,
  KeyRound,
  Camera,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Save,
  RotateCcw,
  Calendar,
  BadgeCheck,
  Loader2,
} from 'lucide-react';
import { extractApiError } from '../../services/dashboardService';
import {
  formatSafeDate,
  getAuthProviderLabel,
  getRoleLabel,
  getSurfaceClasses,
} from './dashboardUtils';

const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const AVATAR_MAX_BYTES = 3 * 1024 * 1024;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 128;
const FULL_NAME_MIN = 2;
const FULL_NAME_MAX = 100;
const COMPANY_NAME_MAX = 120;

const resolveProviderLabel = (provider, hasPassword, hasGoogle) => {
  if (provider === 'hybrid' || (hasPassword && hasGoogle)) {
    return 'بريد إلكتروني + Google';
  }
  if (provider === 'google' || (!hasPassword && hasGoogle)) {
    return 'Google';
  }
  if (typeof getAuthProviderLabel === 'function') {
    return getAuthProviderLabel(provider);
  }
  return 'بريد إلكتروني وكلمة مرور';
};

const evaluatePasswordHint = (value, isLight) => {
  if (!value) return null;
  if (!value.trim() || value.length < PASSWORD_MIN) {
    return {
      label: `الحد الأدنى ${PASSWORD_MIN} أحرف`,
      width: '25%',
      bar: 'bg-rose-500',
      text: isLight ? 'text-rose-700' : 'text-rose-400',
    };
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^a-zA-Z0-9]/.test(value)) score += 1;

  if (score <= 1) {
    return {
      label: 'مقبولة',
      width: '50%',
      bar: 'bg-amber-500',
      text: isLight ? 'text-amber-700' : 'text-amber-400',
    };
  }
  if (score === 2) {
    return {
      label: 'جيدة',
      width: '75%',
      bar: 'bg-cyan-500',
      text: isLight ? 'text-cyan-700' : 'text-cyan-400',
    };
  }
  return {
    label: 'قوية',
    width: '100%',
    bar: 'bg-emerald-500',
    text: isLight ? 'text-emerald-700' : 'text-emerald-400',
  };
};

const InlineAlert = ({ tone = 'error', message, isLight }) => {
  if (!message) return null;
  const isSuccess = tone === 'success';
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`border rounded-xl p-3 text-xs font-bold flex items-start gap-2 ${
        isSuccess
          ? isLight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-emerald-500/12 border-emerald-500/30 text-emerald-200'
          : isLight
          ? 'bg-rose-50 border-rose-200 text-rose-700'
          : 'bg-rose-500/12 border-rose-500/35 text-rose-200'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
      ) : (
        <AlertTriangle size={15} className="shrink-0 mt-0.5" />
      )}
      <span>{message}</span>
    </div>
  );
};

const SettingsTab = ({
  user,
  security,
  isLight,
  loading,
  error,
  onRetry,
  onUpdateProfile,
  onUploadAvatar,
  onDeleteAvatar,
  onChangePassword,
  onSetPassword,
  onRevokeOtherSessions,
}) => {
  const surfaces = useMemo(() => getSurfaceClasses(isLight), [isLight]);

  const role = String(user?.role || 'client').toLowerCase();
  const authProvider = security?.authProvider || user?.authProvider || 'local';
  const hasPassword =
    typeof security?.hasPassword === 'boolean'
      ? security.hasPassword
      : typeof user?.hasPassword === 'boolean'
      ? user.hasPassword
      : authProvider !== 'google';
  const hasGoogle =
    typeof security?.hasGoogle === 'boolean'
      ? security.hasGoogle
      : typeof user?.hasGoogle === 'boolean'
      ? user.hasGoogle
      : authProvider === 'google' || authProvider === 'hybrid' || Boolean(user?.googleId);
  const passwordChangedAt = security?.passwordChangedAt || user?.passwordChangedAt || null;
  const tokenVersion = Number.isInteger(security?.tokenVersion)
    ? security.tokenVersion
    : Number.isInteger(user?.tokenVersion)
    ? user.tokenVersion
    : 0;

  // === حالة الصورة الشخصية ===
  const fileInputRef = useRef(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(''); // 'upload' | 'delete' | ''
  const [avatarFeedback, setAvatarFeedback] = useState(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  // === حالة تعديل الملف الشخصي ===
  const savedProfileRef = useRef({
    fullName: user?.fullName || '',
    companyName: user?.companyName || '',
  });
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    companyName: user?.companyName || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  useEffect(() => {
    const next = {
      fullName: user?.fullName || '',
      companyName: user?.companyName || '',
    };
    const prevSaved = savedProfileRef.current;
    savedProfileRef.current = next;

    setProfileForm((curr) => {
      const wasDirty =
        curr.fullName !== prevSaved.fullName || curr.companyName !== prevSaved.companyName;
      return wasDirty ? curr : next;
    });
  }, [user?.fullName, user?.companyName]);

  const isProfileDirty =
    profileForm.fullName.trim() !== savedProfileRef.current.fullName.trim() ||
    profileForm.companyName.trim() !== savedProfileRef.current.companyName.trim();

  // === حالة كلمة المرور ===
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  const passwordHint = useMemo(
    () => evaluatePasswordHint(passwordForm.newPassword, isLight),
    [passwordForm.newPassword, isLight]
  );

  // === حالة إنهاء الجلسات الأخرى ===
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [sessionsFeedback, setSessionsFeedback] = useState(null);

  // ==================== معالجات الصورة الشخصية ====================
  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file || avatarBusy) return;

    setAvatarFeedback(null);

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarFeedback({
        tone: 'error',
        message: 'صيغة الصورة غير مدعومة. المسموح به فقط: JPG أو PNG أو WebP.',
      });
      return;
    }

    if (file.size > AVATAR_MAX_BYTES) {
      setAvatarFeedback({
        tone: 'error',
        message: 'حجم الصورة يتجاوز الحد المسموح به (3 ميجابايت كحد أقصى).',
      });
      return;
    }

    setAvatarBusy('upload');
    try {
      const res = await onUploadAvatar(file);
      setAvatarFailed(false);
      setAvatarFeedback({
        tone: 'success',
        message: res?.message || 'تم تحديث الصورة الشخصية بنجاح.',
      });
    } catch (err) {
      setAvatarFeedback({
        tone: 'error',
        message: extractApiError(err, 'تعذر رفع الصورة الشخصية.'),
      });
    } finally {
      setAvatarBusy('');
    }
  };

  const handleAvatarDelete = async () => {
    if (!user?.avatar || avatarBusy) return;
    setAvatarFeedback(null);
    setAvatarBusy('delete');
    try {
      const res = await onDeleteAvatar();
      setAvatarFailed(false);
      setAvatarFeedback({
        tone: 'success',
        message: res?.message || 'تمت إزالة الصورة الشخصية.',
      });
    } catch (err) {
      setAvatarFeedback({
        tone: 'error',
        message: extractApiError(err, 'تعذر إزالة الصورة الشخصية.'),
      });
    } finally {
      setAvatarBusy('');
    }
  };

  // ==================== معالج الملف الشخصي ====================
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profileSaving || !isProfileDirty) return;

    setProfileFeedback(null);
    const trimmedName = profileForm.fullName.trim();
    const trimmedCompany = profileForm.companyName.trim();

    const payload = {};
    if (trimmedName !== savedProfileRef.current.fullName.trim()) {
      if (trimmedName.length < FULL_NAME_MIN || trimmedName.length > FULL_NAME_MAX) {
        setProfileFeedback({
          tone: 'error',
          message: `يجب أن يكون الاسم الكامل بين ${FULL_NAME_MIN} و${FULL_NAME_MAX} حرف.`,
        });
        return;
      }
      payload.fullName = trimmedName;
    }

    if (trimmedCompany !== savedProfileRef.current.companyName.trim()) {
      if (trimmedCompany.length > COMPANY_NAME_MAX) {
        setProfileFeedback({
          tone: 'error',
          message: `يجب ألا يتجاوز اسم الشركة ${COMPANY_NAME_MAX} حرفاً.`,
        });
        return;
      }
      payload.companyName = trimmedCompany;
    }

    if (Object.keys(payload).length === 0) return;

    setProfileSaving(true);
    try {
      const res = await onUpdateProfile(payload);
      const nextSaved = {
        fullName: res?.user?.fullName ?? trimmedName,
        companyName: res?.user?.companyName ?? trimmedCompany,
      };
      savedProfileRef.current = nextSaved;
      setProfileForm(nextSaved);
      setProfileFeedback({
        tone: 'success',
        message: res?.message || 'تم حفظ بيانات الملف الشخصي بنجاح.',
      });
    } catch (err) {
      setProfileFeedback({
        tone: 'error',
        message: extractApiError(err, 'تعذر تحديث بيانات الملف الشخصي.'),
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleResetProfile = () => {
    setProfileForm({ ...savedProfileRef.current });
    setProfileFeedback(null);
  };

  // ==================== معالج كلمة المرور ====================
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordSaving) return;

    setPasswordFeedback(null);
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (hasPassword && !currentPassword) {
      setPasswordFeedback({
        tone: 'error',
        message: 'يرجى إدخال كلمة المرور الحالية.',
      });
      return;
    }

    if (!newPassword.trim()) {
      setPasswordFeedback({
        tone: 'error',
        message: 'كلمة المرور الجديدة لا يمكن أن تتكون من مسافات فقط.',
      });
      return;
    }

    if (newPassword.length < PASSWORD_MIN || newPassword.length > PASSWORD_MAX) {
      setPasswordFeedback({
        tone: 'error',
        message: `يجب أن تتكون كلمة المرور من ${PASSWORD_MIN} إلى ${PASSWORD_MAX} حرفاً.`,
      });
      return;
    }

    if (hasPassword && currentPassword === newPassword) {
      setPasswordFeedback({
        tone: 'error',
        message: 'كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        tone: 'error',
        message: 'تأكيد كلمة المرور غير مطابق لكلمة المرور الجديدة.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = hasPassword
        ? await onChangePassword({ currentPassword, newPassword, confirmPassword })
        : await onSetPassword({ newPassword, confirmPassword });

      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswords({ current: false, next: false, confirm: false });
      setPasswordFeedback({
        tone: 'success',
        message:
          res?.message ||
          (hasPassword
            ? 'تم تغيير كلمة المرور وإنهاء الجلسات الأخرى بنجاح.'
            : 'تم إنشاء كلمة المرور بنجاح.'),
      });
    } catch (err) {
      setPasswordFeedback({
        tone: 'error',
        message: extractApiError(
          err,
          hasPassword ? 'تعذر تغيير كلمة المرور.' : 'تعذر إنشاء كلمة المرور.'
        ),
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  // ==================== معالج إنهاء الجلسات الأخرى ====================
  const handleConfirmRevokeSessions = async () => {
    if (revoking) return;
    setSessionsFeedback(null);
    setRevoking(true);
    try {
      const res = await onRevokeOtherSessions();
      setConfirmRevoke(false);
      setSessionsFeedback({
        tone: 'success',
        message: res?.message || 'تم إنهاء جميع الجلسات الأخرى وإبقاء هذه الجلسة نشطة.',
      });
    } catch (err) {
      setSessionsFeedback({
        tone: 'error',
        message: extractApiError(err, 'تعذر إنهاء الجلسات الأخرى.'),
      });
    } finally {
      setRevoking(false);
    }
  };

  const inputBaseClass = `w-full border rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${
    isLight
      ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
      : 'bg-slate-950/70 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/20'
  }`;

  const providerLabel = resolveProviderLabel(authProvider, hasPassword, hasGoogle);

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      {/* الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            إعدادات الحساب والأمان
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            تعديل بيانات ملفك الشخصي، صورتك، كلمة المرور، وإدارة جلساتك النشطة مباشرةً في MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-full border ${
              isLight
                ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                : 'bg-cyan-500/12 border-cyan-500/25 text-cyan-300'
            }`}
          >
            <BadgeCheck size={14} /> {providerLabel}
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={onRetry}
            aria-label="تحديث بيانات الحساب"
            className={`p-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div
          className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isLight
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs font-bold">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border cursor-pointer ${
              isLight ? 'bg-white border-rose-200' : 'bg-slate-900 border-rose-500/30'
            }`}
          >
            <RefreshCw size={13} /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* 1. الصورة الشخصية */}
      <section className={`border rounded-3xl p-6 space-y-4 ${surfaces.card}`}>
        <h2
          className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          <Camera size={18} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
          الصورة الشخصية
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative w-20 h-20 shrink-0">
            {user?.avatar && !avatarFailed ? (
              <img
                src={user.avatar}
                alt={user.fullName || 'صورة الحساب'}
                onError={() => setAvatarFailed(true)}
                className="w-20 h-20 rounded-2xl object-cover border border-cyan-500/35"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-['Alexandria',sans-serif] font-black text-2xl border border-cyan-400/30">
                {user?.fullName?.trim()?.charAt(0) || 'X'}
              </div>
            )}

            {avatarBusy && (
              <div className="absolute inset-0 rounded-2xl bg-slate-950/60 flex items-center justify-center text-white">
                <Loader2 size={22} className="animate-spin" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarFileChange}
              />
              <button
                type="button"
                disabled={Boolean(avatarBusy)}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {avatarBusy === 'upload' ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Camera size={14} />
                )}
                {user?.avatar ? 'تغيير الصورة' : 'رفع صورة شخصية'}
              </button>

              {user?.avatar && (
                <button
                  type="button"
                  disabled={Boolean(avatarBusy)}
                  onClick={handleAvatarDelete}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                    isLight
                      ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                  }`}
                >
                  {avatarBusy === 'delete' ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  إزالة الصورة
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500">
              الصيغ المدعومة: JPG أو PNG أو WebP — بحد أقصى 3 ميجابايت.
            </p>
          </div>
        </div>

        <InlineAlert
          tone={avatarFeedback?.tone}
          message={avatarFeedback?.message}
          isLight={isLight}
        />
      </section>

      {/* 2. البيانات الشخصية */}
      <section className={`border rounded-3xl p-6 space-y-5 ${surfaces.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            <User size={18} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
            بيانات الملف الشخصي
          </h2>
          {isProfileDirty && (
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                isLight ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              تعديلات غير محفوظة
            </span>
          )}
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-fullName"
                className={`text-[11px] font-black block ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                الاسم الكامل
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute right-3.5 top-3.5 text-slate-400 pointer-events-none"
                />
                <input
                  id="settings-fullName"
                  type="text"
                  required
                  minLength={FULL_NAME_MIN}
                  maxLength={FULL_NAME_MAX}
                  autoComplete="name"
                  disabled={profileSaving}
                  value={profileForm.fullName}
                  onChange={(e) => {
                    setProfileFeedback(null);
                    setProfileForm((prev) => ({ ...prev, fullName: e.target.value }));
                  }}
                  placeholder="الاسم الكامل"
                  className={`${inputBaseClass} pr-10`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-companyName"
                className={`text-[11px] font-black block ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                اسم الشركة / الجهة <span className="text-slate-400 font-normal">(اختياري)</span>
              </label>
              <div className="relative">
                <Building2
                  size={16}
                  className="absolute right-3.5 top-3.5 text-slate-400 pointer-events-none"
                />
                <input
                  id="settings-companyName"
                  type="text"
                  maxLength={COMPANY_NAME_MAX}
                  autoComplete="organization"
                  disabled={profileSaving}
                  value={profileForm.companyName}
                  onChange={(e) => {
                    setProfileFeedback(null);
                    setProfileForm((prev) => ({ ...prev, companyName: e.target.value }));
                  }}
                  placeholder="مثال: XERIV Technologies"
                  className={`${inputBaseClass} pr-10`}
                />
              </div>
            </div>
          </div>

          <InlineAlert
            tone={profileFeedback?.tone}
            message={profileFeedback?.message}
            isLight={isLight}
          />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={!isProfileDirty || profileSaving}
              className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-['Alexandria',sans-serif] font-bold text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {profileSaving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              حفظ التعديلات
            </button>

            {isProfileDirty && (
              <button
                type="button"
                disabled={profileSaving}
                onClick={handleResetProfile}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <RotateCcw size={14} /> تراجع
              </button>
            )}
          </div>
        </form>

        {/* الحقول الموثّقة للقراءة فقط */}
        <div
          className={`pt-4 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ${
            isLight ? 'border-slate-200/80' : 'border-slate-800/80'
          }`}
        >
          <div className={`border rounded-2xl p-3.5 ${surfaces.subtle}`}>
            <p className="text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Mail size={12} /> البريد الإلكتروني
            </p>
            <p
              dir="ltr"
              className={`text-xs font-mono font-bold truncate text-right ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
              title={user?.email || ''}
            >
              {user?.email || 'غير متوفر'}
            </p>
          </div>

          <div className={`border rounded-2xl p-3.5 ${surfaces.subtle}`}>
            <p className="text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Shield size={12} /> نوع الحساب والصلاحية
            </p>
            <p className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {getRoleLabel(role)}
            </p>
          </div>

          <div className={`border rounded-2xl p-3.5 ${surfaces.subtle}`}>
            <p className="text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <KeyRound size={12} /> طريقة المصادقة
            </p>
            <p className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {providerLabel}
            </p>
          </div>

          <div className={`border rounded-2xl p-3.5 ${surfaces.subtle}`}>
            <p className="text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Calendar size={12} /> تاريخ الانضمام
            </p>
            <p className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {formatSafeDate(user?.createdAt)}
            </p>
          </div>
        </div>
      </section>

      {/* 3. كلمة المرور (تغيير أو إنشاء لحساب Google) */}
      <section className={`border rounded-3xl p-6 space-y-5 ${surfaces.card}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2
            className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            <Lock size={18} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
            {hasPassword ? 'تغيير كلمة المرور' : 'إنشاء كلمة مرور محلية'}
          </h2>

          {hasPassword && (
            <span className="text-[11px] font-bold text-slate-500">
              {passwordChangedAt
                ? `آخر تحديث: ${formatSafeDate(passwordChangedAt)}`
                : 'مرتبطة بحسابك'}
            </span>
          )}
        </div>

        <div
          className={`border rounded-2xl p-3.5 text-xs leading-relaxed ${
            hasPassword
              ? surfaces.subtle
              : isLight
              ? 'bg-cyan-50/80 border-cyan-200 text-cyan-900'
              : 'bg-cyan-500/10 border-cyan-500/25 text-cyan-200'
          }`}
        >
          {hasPassword
            ? 'عند تغيير كلمة المرور سيتم إنهاء جميع الجلسات الأخرى فوراً وتحديث هذه الجلسة بتوكن جديد دون تسجيل خروجك.'
            : 'حسابك مسجّل حالياً عبر Google فقط. إنشاء كلمة مرور سيحوّله إلى حساب هجين لتتمكن من الدخول عبر Google أو عبر البريد الإلكتروني وكلمة المرور.'}
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {hasPassword && (
            <div className="space-y-1.5">
              <label
                htmlFor="settings-currentPassword"
                className={`text-[11px] font-black block ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                كلمة المرور الحالية
              </label>
              <div className="relative">
                <input
                  id="settings-currentPassword"
                  type={showPasswords.current ? 'text' : 'password'}
                  required
                  dir="ltr"
                  autoComplete="current-password"
                  disabled={passwordSaving}
                  value={passwordForm.currentPassword}
                  onChange={(e) => {
                    setPasswordFeedback(null);
                    setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }));
                  }}
                  placeholder="••••••••"
                  className={`${inputBaseClass} text-left pl-11 ${
                    showPasswords.current ? '' : 'tracking-widest'
                  }`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((prev) => ({ ...prev, current: !prev.current }))
                  }
                  aria-label={showPasswords.current ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-newPassword"
                className={`text-[11px] font-black block ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                كلمة المرور الجديدة
              </label>
              <div className="relative">
                <input
                  id="settings-newPassword"
                  type={showPasswords.next ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN}
                  maxLength={PASSWORD_MAX}
                  dir="ltr"
                  autoComplete="new-password"
                  disabled={passwordSaving}
                  value={passwordForm.newPassword}
                  onChange={(e) => {
                    setPasswordFeedback(null);
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }));
                  }}
                  placeholder="••••••••"
                  className={`${inputBaseClass} text-left pl-11 ${
                    showPasswords.next ? '' : 'tracking-widest'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => ({ ...prev, next: !prev.next }))}
                  aria-label={showPasswords.next ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPasswords.next ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {passwordHint && (
                <div className="pt-1 space-y-1">
                  <div
                    className={`h-1.5 rounded-full overflow-hidden ${
                      isLight ? 'bg-slate-200' : 'bg-slate-800'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${passwordHint.bar}`}
                      style={{ width: passwordHint.width }}
                    />
                  </div>
                  <p className={`text-[10px] font-bold ${passwordHint.text}`}>
                    قوة كلمة المرور (مؤشر استرشادي): {passwordHint.label}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-confirmPassword"
                className={`text-[11px] font-black block ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                تأكيد كلمة المرور الجديدة
              </label>
              <div className="relative">
                <input
                  id="settings-confirmPassword"
                  type={showPasswords.confirm ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN}
                  maxLength={PASSWORD_MAX}
                  dir="ltr"
                  autoComplete="new-password"
                  disabled={passwordSaving}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => {
                    setPasswordFeedback(null);
                    setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
                  }}
                  placeholder="••••••••"
                  className={`${inputBaseClass} text-left pl-11 ${
                    showPasswords.confirm ? '' : 'tracking-widest'
                  }`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))
                  }
                  aria-label={showPasswords.confirm ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <InlineAlert
            tone={passwordFeedback?.tone}
            message={passwordFeedback?.message}
            isLight={isLight}
          />

          <div className="pt-1">
            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-['Alexandria',sans-serif] font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {passwordSaving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <ShieldCheck size={15} />
              )}
              {hasPassword ? 'تحديث كلمة المرور' : 'إنشاء كلمة المرور'}
            </button>
          </div>
        </form>
      </section>

      {/* 4. إدارة الجلسات والأمان */}
      <section className={`border rounded-3xl p-6 space-y-4 ${surfaces.card}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2
            className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            <ShieldCheck size={18} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
            الجلسات النشطة
          </h2>
          <span
            dir="ltr"
            className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-full border w-fit ${
              isLight
                ? 'bg-slate-50 border-slate-200 text-slate-600'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            Session v{tokenVersion}
          </span>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          إذا كنت قد سجّلت الدخول من جهاز آخر أو تشك في وجود جلسة غير مصرّح بها، يمكنك إبطال جميع التوكنات السابقة فوراً مع إبقاء هذه الجلسة نشطة.
        </p>

        <InlineAlert
          tone={sessionsFeedback?.tone}
          message={sessionsFeedback?.message}
          isLight={isLight}
        />

        {!confirmRevoke ? (
          <button
            type="button"
            disabled={revoking}
            onClick={() => {
              setSessionsFeedback(null);
              setConfirmRevoke(true);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
              isLight
                ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
            }`}
          >
            <LogOut size={15} /> إنهاء جميع الجلسات الأخرى
          </button>
        ) : (
          <div
            className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isLight
                ? 'bg-rose-50/70 border-rose-200'
                : 'bg-rose-500/10 border-rose-500/30'
            }`}
          >
            <p className={`text-xs font-bold ${isLight ? 'text-rose-800' : 'text-rose-200'}`}>
              هل تريد تأكيد إنهاء جميع الجلسات على الأجهزة والمتصفحات الأخرى؟
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={revoking}
                onClick={handleConfirmRevokeSessions}
                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {revoking ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <LogOut size={14} />
                )}
                تأكيد الإنهاء
              </button>
              <button
                type="button"
                disabled={revoking}
                onClick={() => setConfirmRevoke(false)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer disabled:opacity-50 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default SettingsTab;