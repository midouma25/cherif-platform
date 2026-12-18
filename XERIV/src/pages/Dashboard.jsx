import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard,
  Terminal,
  Activity,
  BookOpen,
  ShieldCheck,
  Settings,
  LogOut,
  Bell,
  Search,
  Hexagon,
  Zap,
  ArrowUpLeft,
  Clock,
  CheckCircle2,
  CreditCard,
  ChevronLeft,
  ShieldAlert,
  Menu,
  X,
  Command,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  Bookmark,
  ExternalLink,
  LifeBuoy,
  KeyRound,
  Layers,
  Award,
  User,
  GraduationCap,
  Presentation,
  Building2,
  Shield,
  Check,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { dashboardService, extractApiError } from '../services/dashboardService';
import LicenseCard from '../components/dashboard/LicenseCard';
import LicensesTab from '../components/dashboard/LicensesTab';
import {
  ALLOWED_TABS,
  STORAGE_KEYS,
  safeReadStorage,
  safeWriteStorage,
  formatSafeDate,
  getRelativeTimeLabel,
  maskLicenseKey,
  getArticleTitle,
  getArticleExcerpt,
  getDeckPath,
  getAuthProviderLabel,
  getRoleLabel,
  computeRank,
  copyTextSafely,
  buildLicenseSupportText,
  getSurfaceClasses,
} from '../components/dashboard/dashboardUtils';

const isCanceled = (err) =>
  axios.isCancel(err) || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError';

const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const activeTab = ALLOWED_TABS.has(initialTab) ? initialTab : 'overview';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // بيانات الداشبورد الحقيقية من الباك إند
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [serverUser, setServerUser] = useState(null);
  const [serverStats, setServerStats] = useState(null);
  const [licenses, setLicenses] = useState([]);
  const [systems, setSystems] = useState([]);
  const [recentArticles, setRecentArticles] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentDecks, setRecentDecks] = useState([]);
  const [savedArticleIds, setSavedArticleIds] = useState([]);
  const [savedArticlesList, setSavedArticlesList] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // تحميل أرشيف Pulse الكامل عند الدخول لتبويب القراءة
  const [allArticles, setAllArticles] = useState([]);
  const [allArticlesLoaded, setAllArticlesLoaded] = useState(false);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [articlesError, setArticlesError] = useState('');
  const [articleQuery, setArticleQuery] = useState('');
  const [articleView, setArticleView] = useState('all');

  // حالة التفاعل على التراخيص والتنبيهات
  const [revealedKeys, setRevealedKeys] = useState({});
  const [copiedId, setCopiedId] = useState('');
  const [copiedSupportId, setCopiedSupportId] = useState('');
  const [savingId, setSavingId] = useState('');
  const [toast, setToast] = useState(null);

  const [readArticles, setReadArticles] = useState(() =>
    safeReadStorage(STORAGE_KEYS.readArticles, [])
  );
  const [readNotifIds, setReadNotifIds] = useState(() =>
    safeReadStorage(STORAGE_KEYS.readNotifs, [])
  );
  const [onboardingDismissed, setOnboardingDismissed] = useState(() =>
    safeReadStorage(STORAGE_KEYS.onboardingDismissed, false)
  );

  const notifRef = useRef(null);
  const paletteInputRef = useRef(null);
  const copyTimerRef = useRef(null);
  const supportTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const { user: authUser, logout } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const surfaces = useMemo(() => getSurfaceClasses(isLight), [isLight]);
  const navigate = useNavigate();

  const user = serverUser || authUser;

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const setActiveTab = useCallback(
    (tabId) => {
      const next = ALLOWED_TABS.has(tabId) ? tabId : 'overview';
      const nextParams = new URLSearchParams(searchParams);
      if (next === 'overview') nextParams.delete('tab');
      else nextParams.set('tab', next);
      setSearchParams(nextParams, { replace: true });
      setMobileMenuOpen(false);
    },
    [searchParams, setSearchParams]
  );

  // 1. تحميل البيانات الموحّدة من /api/dashboard/overview
  useEffect(() => {
    const controller = new AbortController();
    setOverviewLoading(true);
    setOverviewError('');

    dashboardService
      .fetchOverview(controller.signal)
      .then((data) => {
        setServerUser(data.user || null);
        setServerStats(data.stats || null);
        setLicenses(
          (Array.isArray(data.licenses) ? data.licenses : []).map((lic, idx) => ({
            ...lic,
            _uiId: lic?._id || lic?.licenseKey || `lic-${idx}`,
          }))
        );
        setSystems(Array.isArray(data.systems) ? data.systems : []);
        setRecentArticles(Array.isArray(data.recentArticles) ? data.recentArticles : []);
        setRecentCourses(Array.isArray(data.recentCourses) ? data.recentCourses : []);
        setRecentDecks(Array.isArray(data.recentDecks) ? data.recentDecks : []);
        setSavedArticleIds(Array.isArray(data.savedArticleIds) ? data.savedArticleIds : []);
        setSavedArticlesList(Array.isArray(data.savedArticles) ? data.savedArticles : []);
      })
      .catch((err) => {
        if (isCanceled(err)) return;
        setOverviewError(extractApiError(err, 'تعذر تحميل بيانات لوحة التحكم من الخادم.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setOverviewLoading(false);
      });

    return () => controller.abort();
  }, [refreshKey]);

  // 2. تحميل أرشيف Pulse الكامل عند الحاجة (مرة واحدة أو عند التحديث)
  useEffect(() => {
    if (activeTab !== 'reading' || allArticlesLoaded) return undefined;

    const controller = new AbortController();
    setArticlesLoading(true);
    setArticlesError('');

    dashboardService
      .fetchPulseArticles(controller.signal)
      .then((items) => {
        setAllArticles(items);
        setAllArticlesLoaded(true);
      })
      .catch((err) => {
        if (isCanceled(err)) return;
        setArticlesError('تعذر جلب الأرشيف الكامل لمقالات Pulse. حاول مرة أخرى.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setArticlesLoading(false);
      });

    return () => controller.abort();
  }, [activeTab, allArticlesLoaded]);

  // اختصارات لوحة المفاتيح (Ctrl/Cmd + K و Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsPaletteOpen(false);
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isPaletteOpen) {
      const id = window.setTimeout(() => paletteInputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
    setPaletteQuery('');
    return undefined;
  }, [isPaletteOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (supportTimerRef.current) window.clearTimeout(supportTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    },
    []
  );

  // قيم مشتقة مطابقة لنموذج User.js
  const role = String(user?.role || 'client').toLowerCase();
  const isSuperAdmin = role === 'superadmin';
  const isAdmin = isSuperAdmin || role === 'admin';
  const userExp = typeof user?.exp === 'number' ? user.exp : 0;
  const rank = useMemo(() => computeRank(userExp), [userExp]);

  const activeLicensesCount =
    serverStats?.activeLicenses ?? licenses.filter((l) => l.status === 'active').length;
  const suspendedLicensesCount =
    serverStats?.suspendedLicenses ?? licenses.filter((l) => l.status === 'suspended').length;
  const totalLicensesCount = serverStats?.totalLicenses ?? licenses.length;

  const articlesPool = allArticlesLoaded ? allArticles : recentArticles;
  const overviewArticles = useMemo(() => recentArticles.slice(0, 3), [recentArticles]);

  const filteredArticles = useMemo(() => {
    const sourceList = articleView === 'saved' ? savedArticlesList : articlesPool;
    const q = articleQuery.trim().toLowerCase();
    return sourceList.filter((art) => {
      if (!q) return true;
      return (
        getArticleTitle(art).toLowerCase().includes(q) ||
        getArticleExcerpt(art).toLowerCase().includes(q) ||
        (art?.category || '').toLowerCase().includes(q)
      );
    });
  }, [articleView, savedArticlesList, articlesPool, articleQuery]);

  // إشعارات ديناميكية مشتقة من حالة MongoDB الفعلية
  const notifications = useMemo(() => {
    const list = [];
    if (suspendedLicensesCount > 0) {
      list.push({
        id: `lic-suspended-${suspendedLicensesCount}`,
        title: `لديك ${suspendedLicensesCount} ترخيص موقوف`,
        desc: 'راجع قسم التراخيص وانسخ بيانات الدعم للتواصل مع الإدارة.',
        time: 'تنبيه مهم',
        action: () => setActiveTab('licenses'),
      });
    }
    if (recentArticles[0]) {
      list.push({
        id: `article-${recentArticles[0]._id}`,
        title: 'إصدار جديد في مرصد Pulse',
        desc: getArticleTitle(recentArticles[0]),
        time: getRelativeTimeLabel(recentArticles[0].createdAt),
        action: () => navigate(`/article/${recentArticles[0]._id}`),
      });
    }
    if (recentDecks[0]) {
      list.push({
        id: `deck-${recentDecks[0]._id}`,
        title: 'كورس تطبيقي جديد متاح',
        desc: recentDecks[0].title,
        time: getRelativeTimeLabel(recentDecks[0].createdAt),
        action: () => navigate(getDeckPath(recentDecks[0])),
      });
    }
    if (user?.email) {
      list.push({
        id: 'account-ready',
        title: 'حسابك موثّق وجاهز',
        desc: `${user.email} — مزامنة المحفوظات والتراخيص نشطة.`,
        time: 'حالة الحساب',
        action: () => setActiveTab('settings'),
      });
    }
    return list;
  }, [navigate, recentArticles, recentDecks, setActiveTab, suspendedLicensesCount, user?.email]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [notifications, readNotifIds]
  );

  // خطوات التهيئة
  const onboardingSteps = useMemo(
    () => [
      {
        id: 'verify',
        label: 'توثيق حسابك وتسجيل الدخول',
        done: Boolean(user?.email),
        actionLabel: 'إعدادات الحساب',
        onClick: () => setActiveTab('settings'),
      },
      {
        id: 'license',
        label: 'تفعيل أول ترخيص نظام (B2B)',
        done: totalLicensesCount > 0,
        actionLabel: 'تصفح الأنظمة',
        onClick: () => navigate('/systems'),
      },
      {
        id: 'read',
        label: 'قراءة أول مقال من مرصد Pulse',
        done: readArticles.length > 0,
        actionLabel: 'فتح Pulse',
        onClick: () => setActiveTab('reading'),
      },
      {
        id: 'save',
        label: 'حفظ مقال في مكتبة حسابك',
        done: savedArticleIds.length > 0,
        actionLabel: 'استعراض المقالات',
        onClick: () => setActiveTab('reading'),
      },
    ],
    [
      navigate,
      readArticles.length,
      savedArticleIds.length,
      setActiveTab,
      totalLicensesCount,
      user?.email,
    ]
  );

  const completedOnboarding = onboardingSteps.filter((s) => s.done).length;
  const onboardingPercent = Math.round((completedOnboarding / onboardingSteps.length) * 100);

  const sidebarLinks = useMemo(
    () => [
      { id: 'overview', name: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
      {
        id: 'licenses',
        name: 'تراخيص الأنظمة (B2B)',
        icon: <Terminal size={18} />,
        badge: totalLicensesCount > 0 ? String(totalLicensesCount) : null,
      },
      {
        id: 'reading',
        name: 'مرصد Pulse',
        icon: <Activity size={18} />,
        badge:
          (serverStats?.availableArticlesCount ?? recentArticles.length) > 0
            ? String(serverStats?.availableArticlesCount ?? recentArticles.length)
            : null,
      },
      {
        id: 'academy',
        name: 'التعلّم (Forge & Decks)',
        icon: <BookOpen size={18} />,
      },
      { id: 'billing', name: 'الفواتير والاشتراكات', icon: <CreditCard size={18} /> },
      { id: 'settings', name: 'إعدادات الحساب', icon: <Settings size={18} /> },
    ],
    [recentArticles.length, serverStats?.availableArticlesCount, totalLicensesCount]
  );

  const markArticleRead = useCallback((id) => {
    if (!id) return;
    setReadArticles((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      safeWriteStorage(STORAGE_KEYS.readArticles, next);
      return next;
    });
  }, []);

  // نتائج البحث السريع (Command Palette) تشمل المسارات الفعلية من App_4.jsx
  const paletteResults = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const items = [
      ...sidebarLinks.map((link) => ({
        id: `tab-${link.id}`,
        group: 'التنقل الداخلي',
        title: link.name,
        subtitle: 'فتح القسم داخل لوحة العميل',
        icon: link.icon,
        onSelect: () => setActiveTab(link.id),
      })),
      {
        id: 'route-systems',
        group: 'صفحات المنصة',
        title: 'متجر الأنظمة (B2B)',
        subtitle: '/systems',
        icon: <Layers size={16} />,
        onSelect: () => navigate('/systems'),
      },
      {
        id: 'route-forge',
        group: 'صفحات المنصة',
        title: 'XERIV Forge (كراش كورسات)',
        subtitle: '/forge',
        icon: <GraduationCap size={16} />,
        onSelect: () => navigate('/forge'),
      },
      {
        id: 'route-decks',
        group: 'صفحات المنصة',
        title: 'الكورسات التطبيقية والأدلة (Decks)',
        subtitle: '/decks',
        icon: <Presentation size={16} />,
        onSelect: () => navigate('/decks'),
      },
      {
        id: 'route-vault',
        group: 'صفحات المنصة',
        title: 'الخزنة (Vault)',
        subtitle: '/vault',
        icon: <Shield size={16} />,
        onSelect: () => navigate('/vault'),
      },
      ...licenses.map((lic) => ({
        id: `lic-${lic._uiId}`,
        group: 'تراخيصك',
        title: lic.systemName || 'نظام XERIV',
        subtitle: maskLicenseKey(lic.licenseKey),
        icon: <KeyRound size={16} />,
        onSelect: () => setActiveTab('licenses'),
      })),
      ...articlesPool.slice(0, 12).map((art) => ({
        id: `art-${art._id}`,
        group: 'مقالات Pulse',
        title: getArticleTitle(art),
        subtitle: formatSafeDate(art.createdAt),
        icon: <Activity size={16} />,
        onSelect: () => {
          markArticleRead(art._id);
          navigate(`/article/${art._id}`);
        },
      })),
    ];

    if (!q) return items.slice(0, 10);
    return items
      .filter(
        (item) =>
          (item.title || '').toLowerCase().includes(q) ||
          (item.subtitle || '').toLowerCase().includes(q) ||
          (item.group || '').toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [articlesPool, licenses, markArticleRead, navigate, paletteQuery, setActiveTab, sidebarLinks]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleToggleReveal = (id) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyKey = async (id, value) => {
    const ok = await copyTextSafely(value);
    if (!ok) {
      showToast('تعذر النسخ تلقائياً. يرجى النسخ يدوياً.', 'error');
      return;
    }
    setCopiedId(id);
    showToast('تم نسخ مفتاح الترخيص إلى الحافظة.', 'success');
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(''), 1800);
  };

  const handleCopySupport = async (id, license) => {
    const text = buildLicenseSupportText(license, user);
    const ok = await copyTextSafely(text);
    if (!ok) {
      showToast('تعذر نسخ بيانات الدعم.', 'error');
      return;
    }
    setCopiedSupportId(id);
    showToast('تم نسخ ملخص بيانات الترخيص لإرساله للدعم.', 'success');
    if (supportTimerRef.current) window.clearTimeout(supportTimerRef.current);
    supportTimerRef.current = window.setTimeout(() => setCopiedSupportId(''), 1800);
  };

  // حفظ / إزالة المقال من MongoDB مباشرةً مع تحديث فوري (Optimistic UI)
  const handleToggleSaveArticle = async (articleObj) => {
    const articleId = String(articleObj?._id || '');
    if (!articleId || savingId === articleId) return;

    const prevIds = savedArticleIds;
    const prevList = savedArticlesList;
    const isCurrentlySaved = prevIds.includes(articleId);

    setSavingId(articleId);
    setSavedArticleIds(
      isCurrentlySaved ? prevIds.filter((id) => id !== articleId) : [...prevIds, articleId]
    );
    setSavedArticlesList(
      isCurrentlySaved
        ? prevList.filter((item) => String(item._id) !== articleId)
        : [articleObj, ...prevList]
    );

    try {
      const result = await dashboardService.toggleSavedArticle(articleId);
      setSavedArticleIds(result.savedArticleIds);
      showToast(
        result.saved ? 'تم حفظ المقال في حسابك.' : 'تمت إزالة المقال من المحفوظات.',
        'success'
      );
    } catch (err) {
      setSavedArticleIds(prevIds);
      setSavedArticlesList(prevList);
      showToast(extractApiError(err, 'تعذر تحديث المحفوظات على الخادم.'), 'error');
    } finally {
      setSavingId('');
    }
  };

  const markAllNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds(allIds);
    safeWriteStorage(STORAGE_KEYS.readNotifs, allIds);
  };

  const markNotificationRead = (id) => {
    setReadNotifIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      safeWriteStorage(STORAGE_KEYS.readNotifs, next);
      return next;
    });
  };

  const dismissOnboarding = () => {
    setOnboardingDismissed(true);
    safeWriteStorage(STORAGE_KEYS.onboardingDismissed, true);
  };

  const handleRefreshAll = () => {
    setAllArticlesLoaded(false);
    setRefreshKey((k) => k + 1);
  };

  const renderArticleCard = (art) => {
    const artId = String(art._id);
    const isSaved = savedArticleIds.includes(artId);
    const isRead = readArticles.includes(artId);
    const excerpt = getArticleExcerpt(art);

    return (
      <div
        key={artId}
        className={`group border p-4 rounded-2xl transition-all flex items-start justify-between gap-3 ${
          isLight
            ? 'bg-slate-50 hover:bg-slate-100/90 border-slate-200/80'
            : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800/80'
        }`}
      >
        <Link
          to={`/article/${artId}`}
          onClick={() => markArticleRead(artId)}
          className="flex-1 min-w-0"
        >
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Clock size={11} /> {getRelativeTimeLabel(art.createdAt)}
            </span>
            {art.readingTime && <span>• {art.readingTime} د قراءة</span>}
            {art.category && (
              <span
                className={`px-2 py-0.5 rounded-md ${
                  isLight ? 'bg-indigo-50 text-indigo-700' : 'bg-indigo-500/15 text-indigo-300'
                }`}
              >
                {art.category}
              </span>
            )}
            {isRead && (
              <span
                className={`inline-flex items-center gap-1 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                <CheckCircle2 size={11} /> مقروء
              </span>
            )}
          </div>
          <h4
            className={`text-sm font-bold line-clamp-2 leading-relaxed transition-colors ${
              isLight
                ? 'text-slate-800 group-hover:text-cyan-700'
                : 'text-slate-200 group-hover:text-cyan-300'
            }`}
          >
            {getArticleTitle(art)}
          </h4>
          {excerpt && (
            <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">{excerpt}</p>
          )}
        </Link>

        <button
          type="button"
          disabled={savingId === artId}
          onClick={() => handleToggleSaveArticle(art)}
          aria-label={isSaved ? 'إزالة المقال من المحفوظات' : 'حفظ المقال في حسابك'}
          className={`shrink-0 p-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 ${
            isSaved
              ? isLight
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
              : isLight
              ? 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
              : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-200'
          }`}
        >
          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>
    );
  };

  const renderSkeletons = () => (
    <div className="space-y-3" aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div key={item} className={`p-4 rounded-2xl border animate-pulse ${surfaces.subtle}`}>
          <div className="h-2.5 w-24 rounded bg-slate-500/20 mb-3" />
          <div className="h-4 w-4/5 rounded bg-slate-500/20 mb-2" />
          <div className="h-3 w-3/5 rounded bg-slate-500/15" />
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`fixed inset-0 h-dvh flex overflow-hidden z-[100] font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* إشعار Toast مؤقت */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-5 z-[200] px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-xl ${
            toast.tone === 'error'
              ? isLight
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-rose-950 border-rose-500/40 text-rose-200'
              : isLight
              ? 'bg-white border-emerald-200 text-emerald-800'
              : 'bg-[#0b1120] border-emerald-500/40 text-emerald-300'
          }`}
        >
          {toast.tone === 'error' ? <AlertTriangle size={15} /> : <Check size={15} />}
          <span>{toast.message}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* الشريط الجانبي */}
      <aside
        className={`fixed inset-y-0 right-0 lg:static w-72 border-l flex flex-col z-40 shrink-0 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        } ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-[0_0_40px_rgba(15,23,42,0.08)] lg:shadow-[0_0_40px_rgba(15,23,42,0.04)]'
            : 'bg-[#0b1120] border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.5)]'
        }`}
      >
        <div
          className={`h-20 flex items-center justify-between px-6 border-b shrink-0 ${
            isLight ? 'border-slate-200/80' : 'border-slate-800/80'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon
              size={24}
              className={
                isLight
                  ? 'text-cyan-600 group-hover:text-cyan-500 transition-colors'
                  : 'text-cyan-400 group-hover:text-cyan-300 transition-colors'
              }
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

          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                to={isSuperAdmin ? '/super-admin' : '/studio'}
                className={`text-[10px] font-black border px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                  isLight
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                <ShieldAlert size={12} /> الإدارة
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="إغلاق القائمة الجانبية"
              className={`lg:hidden p-1.5 rounded-lg border cursor-pointer ${
                isLight ? 'border-slate-200 text-slate-600' : 'border-slate-800 text-slate-400'
              }`}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* بطاقة المستخدم */}
        <div
          className={`p-5 border-b shrink-0 ${
            isLight
              ? 'border-slate-200/70 bg-slate-50/70'
              : 'border-slate-800/50 bg-slate-900/25'
          }`}
        >
          <div className="flex items-center gap-3">
            {user?.avatar && !avatarFailed ? (
              <img
                src={user.avatar}
                alt={user.fullName || 'صورة الحساب'}
                onError={() => setAvatarFailed(true)}
                className="w-11 h-11 rounded-2xl object-cover border border-cyan-400/40 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-['Alexandria',sans-serif] font-black text-base shadow-[0_0_18px_rgba(8,145,178,0.28)] border border-cyan-400/30 shrink-0">
                {user?.fullName?.trim()?.charAt(0) || 'X'}
              </div>
            )}
            <div className="overflow-hidden min-w-0 flex-1">
              <h3
                className={`font-['Alexandria',sans-serif] font-bold text-sm truncate ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {user?.fullName || 'مستخدم XERIV'}
              </h3>
              <p
                className={`text-xs font-mono mt-0.5 truncate ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                {user?.email || '—'}
              </p>
            </div>
          </div>

          <div
            className={`mt-4 border rounded-xl p-3 ${
              isLight ? 'bg-white border-slate-200/90' : 'bg-slate-900/90 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div
                className={`flex items-center gap-1.5 text-[11px] font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                <Zap size={13} /> المستوى {rank.level} • {rank.title}
              </div>
              <span
                className={`font-mono text-[11px] font-black ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {rank.safeExp} EXP
              </span>
            </div>
            <div
              className={`h-1.5 rounded-full overflow-hidden ${
                isLight ? 'bg-slate-200/80' : 'bg-slate-800'
              }`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-l from-cyan-500 to-amber-500 transition-all duration-500"
                style={{ width: `${rank.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-5 px-3.5 space-y-1.5">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-400 uppercase mb-2">
            مساحة العميل
          </p>
          {sidebarLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? isLight
                      ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                      : 'bg-cyan-500/12 text-cyan-300 border border-cyan-500/25'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {link.icon}
                  <span className="truncate">{link.name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {link.badge && (
                    <span
                      className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-full ${
                        isActive
                          ? isLight
                            ? 'bg-cyan-600 text-white'
                            : 'bg-cyan-500/30 text-cyan-200'
                          : isLight
                          ? 'bg-slate-200/80 text-slate-700'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <ChevronLeft size={15} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        <div
          className={`p-3.5 border-t space-y-2 shrink-0 ${
            isLight ? 'border-slate-200/80' : 'border-slate-800/80'
          }`}
        >
          <Link
            to="/systems"
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors border ${
              isLight
                ? 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-cyan-50 hover:border-cyan-200'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-cyan-500/10 hover:border-cyan-500/30'
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles size={15} /> استكشاف حلول B2B
            </span>
            <ArrowUpLeft size={14} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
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

      {/* المحتوى الرئيسي */}
      <main
        className={`flex-1 flex flex-col relative overflow-hidden min-w-0 ${
          isLight ? 'bg-[#F4F6FA]' : 'bg-[#030712]'
        }`}
      >
        <div
          className={`absolute top-[-20%] left-[-10%] w-[520px] h-[520px] rounded-full blur-[120px] pointer-events-none ${
            isLight ? 'bg-cyan-400/10' : 'bg-cyan-900/12'
          }`}
        />

        {/* الشريط العلوي (أزلنا AccessibilityControls المكرر لأن App_4.jsx يعرضه عالمياً) */}
        <header
          className={`h-20 border-b backdrop-blur-xl flex items-center justify-between gap-3 px-4 sm:px-8 relative z-20 shrink-0 ${
            isLight
              ? 'border-slate-200/90 bg-white/85'
              : 'border-slate-800/80 bg-[#0b1120]/60'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة الجانبية"
              className={`lg:hidden w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-700'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <Menu size={19} />
            </button>

            <button
              type="button"
              onClick={() => setIsPaletteOpen(true)}
              aria-label="فتح البحث السريع"
              className={`w-full border rounded-full py-2.5 pr-4 pl-3 text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-500 hover:border-cyan-500/60 hover:bg-white'
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:border-cyan-500/40'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search size={16} className="shrink-0" />
                <span className="truncate">ابحث في التراخيص، Pulse، Forge، Decks...</span>
              </span>
              <span
                dir="ltr"
                className={`hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-500'
                    : 'bg-slate-950 border-slate-700 text-slate-400'
                }`}
              >
                <Command size={10} /> K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleRefreshAll}
              aria-label="تحديث بيانات لوحة التحكم"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <RefreshCw size={16} className={overviewLoading ? 'animate-spin' : ''} />
            </button>

            <div
              className={`hidden md:flex items-center gap-2 border px-3 py-1.5 rounded-full ${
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
                {user?.isActive === false ? 'حساب معلق' : 'حساب نشط'}
              </span>
            </div>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="الإشعارات"
                aria-expanded={notifOpen}
                className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-black flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute left-0 mt-2.5 w-80 sm:w-96 rounded-2xl border overflow-hidden z-50 ${
                    isLight
                      ? 'bg-white border-slate-200 shadow-2xl shadow-slate-900/10'
                      : 'bg-[#0b1120] border-slate-700/80 shadow-2xl shadow-black/70'
                  }`}
                >
                  <div
                    className={`px-4 py-3 border-b flex items-center justify-between ${
                      isLight ? 'border-slate-200/80' : 'border-slate-800'
                    }`}
                  >
                    <span
                      className={`text-sm font-black font-['Alexandria',sans-serif] ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      التنبيهات ({unreadCount} جديد)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className={`text-[11px] font-bold cursor-pointer hover:underline ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        تحديد الكل كمقروء
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-500/10">
                    {notifications.map((n) => {
                      const isUnread = !readNotifIds.includes(n.id);
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            n.action();
                          }}
                          className={`w-full text-right p-4 transition-colors cursor-pointer ${
                            isUnread
                              ? isLight
                                ? 'bg-cyan-50/60 hover:bg-cyan-50'
                                : 'bg-cyan-500/8 hover:bg-cyan-500/12'
                              : isLight
                              ? 'hover:bg-slate-50'
                              : 'hover:bg-slate-900/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span
                              className={`text-xs font-black ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-500 shrink-0">{n.time}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {n.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* جسم الصفحة */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 relative z-10 custom-scrollbar">
          {/* شريط خطأ مركزي عند تعذر الاتصال بـ /api/dashboard/overview */}
          {overviewError && (
            <div
              className={`max-w-7xl mx-auto mb-6 border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
              }`}
            >
              <div className="flex items-start gap-2.5 text-xs font-bold">
                <AlertTriangle size={17} className="shrink-0 mt-0.5" />
                <span>{overviewError}</span>
              </div>
              <button
                type="button"
                onClick={handleRefreshAll}
                className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border cursor-pointer ${
                  isLight ? 'bg-white border-rose-200' : 'bg-slate-900 border-rose-500/30'
                }`}
              >
                <RefreshCw size={13} /> إعادة المحاولة
              </button>
            </div>
          )}

          {/* ================= نظرة عامة ================= */}
          {activeTab === 'overview' && (
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
              <div
                className={`border rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${surfaces.card}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-black px-2.5 py-1 rounded-full ${
                        isLight
                          ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                      }`}
                    >
                      <Sparkles size={12} /> المستوى {rank.level} • {rank.title}
                    </span>
                    {user?.companyName && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                        <Building2 size={12} /> {user.companyName}
                      </span>
                    )}
                  </div>
                  <h1
                    className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black truncate ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    أهلاً بك، {user?.fullName || 'شريكنا العزيز'}
                  </h1>
                  <p
                    className={`text-sm mt-2 max-w-2xl leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    متابعة مباشرة لتراخيص الأنظمة، المحفوظات المرتبطة بحسابك في MongoDB، وإصدارات
                    Pulse وForge وDecks.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to="/forge"
                    className={`border px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <GraduationCap size={16} /> كراش كورسات Forge
                  </Link>
                  <Link
                    to="/systems"
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-['Alexandria',sans-serif] font-bold text-sm flex items-center gap-2"
                  >
                    تصفح الأنظمة <ArrowUpLeft size={16} />
                  </Link>
                </div>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className={`border p-5 rounded-2xl ${surfaces.card}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-cyan-50 text-cyan-700' : 'bg-cyan-500/12 text-cyan-400'
                      }`}
                    >
                      <Terminal size={20} />
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-1 rounded-md ${
                        suspendedLicensesCount > 0
                          ? isLight
                            ? 'text-rose-700 bg-rose-50 border border-rose-200'
                            : 'text-rose-300 bg-rose-500/15'
                          : isLight
                          ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                          : 'text-emerald-400 bg-emerald-500/10'
                      }`}
                    >
                      {suspendedLicensesCount > 0
                        ? `${suspendedLicensesCount} موقوف`
                        : `${activeLicensesCount} نشط`}
                    </span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {overviewLoading ? '—' : activeLicensesCount}
                  </p>
                  <p className="text-xs font-bold mt-1 text-slate-500">
                    التراخيص النشطة (من أصل {totalLicensesCount})
                  </p>
                </div>

                <div className={`border p-5 rounded-2xl ${surfaces.card}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-indigo-500/12 text-indigo-400'
                      }`}
                    >
                      <Activity size={20} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500">Pulse</span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {overviewLoading ? '—' : serverStats?.availableArticlesCount ?? 0}
                  </p>
                  <p className="text-xs font-bold mt-1 text-slate-500">مقالات منشورة متاحة</p>
                </div>

                <div className={`border p-5 rounded-2xl ${surfaces.card}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/12 text-amber-400'
                      }`}
                    >
                      <Zap size={20} />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      LVL {rank.level}
                    </span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {rank.safeExp}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs font-bold text-slate-500">رصيد الخبرة (EXP)</p>
                    {!rank.isMaxTier && (
                      <span className="text-[10px] font-mono text-amber-500">
                        +{rank.expToNext} للتالي
                      </span>
                    )}
                  </div>
                </div>

                <div className={`border p-5 rounded-2xl ${surfaces.card}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-emerald-500/12 text-emerald-400'
                      }`}
                    >
                      <Bookmark size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-500">مُزامن مع الحساب</span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {overviewLoading ? '—' : savedArticleIds.length}
                  </p>
                  <p className="text-xs font-bold mt-1 text-slate-500">مقالات محفوظة في مكتبتك</p>
                </div>
              </div>

              {!onboardingDismissed && onboardingPercent < 100 && (
                <div className={`border rounded-3xl p-5 sm:p-6 ${surfaces.card}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h2
                        className={`font-['Alexandria',sans-serif] text-base font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        خطوات البداية السريعة ({completedOnboarding}/{onboardingSteps.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        تحديث حالة التراخيص والمحفوظات يتم مباشرةً من قاعدة البيانات.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-black text-cyan-500">
                        {onboardingPercent}%
                      </span>
                      <button
                        type="button"
                        onClick={dismissOnboarding}
                        className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        إخفاء
                      </button>
                    </div>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden mb-4 ${
                      isLight ? 'bg-slate-200/80' : 'bg-slate-800'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                      style={{ width: `${onboardingPercent}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                    {onboardingSteps.map((step) => (
                      <div
                        key={step.id}
                        className={`border rounded-2xl p-3.5 flex flex-col justify-between gap-3 ${surfaces.subtle}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2
                            size={17}
                            className={`shrink-0 mt-0.5 ${
                              step.done
                                ? isLight
                                  ? 'text-emerald-600'
                                  : 'text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          />
                          <span
                            className={`text-xs font-bold leading-relaxed ${
                              step.done
                                ? 'line-through text-slate-400'
                                : isLight
                                ? 'text-slate-800'
                                : 'text-slate-200'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                        {!step.done && (
                          <button
                            type="button"
                            onClick={step.onClick}
                            className={`text-[11px] font-black w-fit cursor-pointer hover:underline ${
                              isLight ? 'text-cyan-700' : 'text-cyan-400'
                            }`}
                          >
                            {step.actionLabel} ←
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-6">
                  <div className={`border rounded-3xl p-5 sm:p-6 ${surfaces.card}`}>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <h2
                        className={`font-['Alexandria',sans-serif] text-lg font-black flex items-center gap-2 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        <Terminal
                          className={isLight ? 'text-cyan-600' : 'text-cyan-400'}
                          size={20}
                        />
                        تراخيص الأنظمة الخاصة بي
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('licenses')}
                        className={`text-xs font-bold cursor-pointer hover:underline ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        إدارة الكل ←
                      </button>
                    </div>

                    {overviewLoading ? (
                      renderSkeletons()
                    ) : licenses.length === 0 ? (
                      <div
                        className={`border border-dashed rounded-2xl p-8 text-center ${
                          isLight
                            ? 'bg-slate-50/80 border-slate-300'
                            : 'bg-slate-900/40 border-slate-800'
                        }`}
                      >
                        <KeyRound size={28} className="mx-auto mb-3 text-slate-400" />
                        <p
                          className={`text-sm font-bold mb-1.5 ${
                            isLight ? 'text-slate-800' : 'text-slate-200'
                          }`}
                        >
                          لا توجد تراخيص برمجية مرتبطة بحسابك حالياً
                        </p>
                        <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto leading-relaxed">
                          عند إصدار أي ترخيص B2B لحسابك سيظهر مفتاح التفعيل وحالته هنا فوراً.
                        </p>
                        <Link
                          to="/systems"
                          className="inline-flex items-center gap-1.5 text-xs font-black bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl"
                        >
                          استعراض أنظمة B2B <ArrowUpLeft size={14} />
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {licenses.slice(0, 3).map((lic) => (
                          <LicenseCard
                            key={lic._uiId}
                            license={lic}
                            isLight={isLight}
                            compact
                            isRevealed={Boolean(revealedKeys[lic._uiId])}
                            isCopied={copiedId === lic._uiId}
                            isSupportCopied={copiedSupportId === lic._uiId}
                            onToggleReveal={handleToggleReveal}
                            onCopyKey={handleCopyKey}
                            onCopySupport={handleCopySupport}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* إجراءات سريعة */}
                  <div className={`border rounded-3xl p-5 sm:p-6 ${surfaces.card}`}>
                    <h2
                      className={`font-['Alexandria',sans-serif] text-base font-black mb-4 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      روابط المنصة السريعة
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          to: '/forge',
                          title: 'XERIV Forge',
                          desc: `${serverStats?.availableCoursesCount ?? 0} كراش كورس تطبيقي`,
                          icon: <GraduationCap size={18} />,
                          tone: 'cyan',
                        },
                        {
                          to: '/decks',
                          title: 'Mastery Decks',
                          desc: `${serverStats?.availableDecksCount ?? 0} دليل وكورس بصري`,
                          icon: <Presentation size={18} />,
                          tone: 'indigo',
                        },
                        {
                          to: '/vault',
                          title: 'خزنة XERIV',
                          desc: 'الأصول والموارد المتاحة',
                          icon: <Shield size={18} />,
                          tone: 'emerald',
                        },
                        {
                          to: '/systems',
                          title: 'متجر الأنظمة',
                          desc: `${serverStats?.availableSystemsCount ?? 0} نظام B2B جاهز`,
                          icon: <Layers size={18} />,
                          tone: 'amber',
                        },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`border rounded-2xl p-4 flex items-center gap-3.5 transition-all ${surfaces.subtle} ${
                            isLight ? 'hover:border-cyan-300' : 'hover:border-cyan-500/40'
                          }`}
                        >
                          <div
                            className={`p-2.5 rounded-xl ${
                              isLight
                                ? 'bg-white border border-slate-200 text-slate-700'
                                : 'bg-slate-950 border border-slate-800 text-cyan-300'
                            }`}
                          >
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-black ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div className={`border rounded-3xl p-5 sm:p-6 ${surfaces.card}`}>
                    <div className="flex items-center justify-between mb-4">
                      <h2
                        className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        <Award size={19} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                        مسار الخبرة والمستوى
                      </h2>
                      <span className="font-mono text-xs font-black text-amber-500">
                        {rank.progressPercent}%
                      </span>
                    </div>
                    <p
                      className={`text-xs leading-relaxed mb-4 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      مستواك الحالي{' '}
                      <strong className={isLight ? 'text-slate-900' : 'text-white'}>
                        {rank.title}
                      </strong>{' '}
                      برصيد <strong className="font-mono">{rank.safeExp} EXP</strong>.
                      {rank.isMaxTier
                        ? ' وصلت إلى أعلى مستوى حالياً.'
                        : ` يفصلك ${rank.expToNext} EXP عن المستوى التالي.`}
                    </p>
                    <div
                      className={`h-2.5 rounded-full overflow-hidden ${
                        isLight ? 'bg-slate-200/80' : 'bg-slate-800'
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-cyan-500 via-blue-500 to-amber-500 transition-all duration-500"
                        style={{ width: `${rank.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className={`border rounded-3xl p-5 sm:p-6 ${surfaces.card}`}>
                    <div className="flex justify-between items-center mb-5">
                      <h2
                        className={`font-['Alexandria',sans-serif] text-lg font-black flex items-center gap-2 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        <Activity
                          className={isLight ? 'text-indigo-600' : 'text-indigo-400'}
                          size={20}
                        />
                        أحدث مقالات Pulse
                      </h2>
                      <Link
                        to="/pulse"
                        className={`text-xs font-bold hover:underline ${
                          isLight ? 'text-indigo-700' : 'text-indigo-400'
                        }`}
                      >
                        المرصد الكامل ←
                      </Link>
                    </div>

                    {overviewLoading ? (
                      renderSkeletons()
                    ) : overviewArticles.length === 0 ? (
                      <p className="text-xs text-slate-500 py-6 text-center">
                        لا توجد مقالات منشورة في مرصد Pulse بعد.
                      </p>
                    ) : (
                      <div className="space-y-3">{overviewArticles.map(renderArticleCard)}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= تبويب تراخيص الأنظمة (مفكك) ================= */}
          {activeTab === 'licenses' && (
            <LicensesTab
              licenses={licenses}
              systems={systems}
              isLight={isLight}
              loading={overviewLoading}
              error={overviewError}
              onRetry={handleRefreshAll}
              revealedKeys={revealedKeys}
              copiedId={copiedId}
              copiedSupportId={copiedSupportId}
              onToggleReveal={handleToggleReveal}
              onCopyKey={handleCopyKey}
              onCopySupport={handleCopySupport}
              onNotify={(msg) => showToast(msg, 'success')}
            />
          )}

          {/* ================= تبويب مرصد Pulse ================= */}
          {activeTab === 'reading' && (
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1
                    className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    مرصد XERIV Pulse
                  </h1>
                  <p className="text-sm text-slate-500 mt-1.5">
                    المحفوظات مرتبطة مباشرةً بحسابك في MongoDB وتظهر من أي جهاز.
                  </p>
                </div>
                <Link
                  to="/pulse"
                  className={`border px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 w-fit ${
                    isLight
                      ? 'bg-white border-slate-200 text-indigo-700 hover:bg-indigo-50'
                      : 'bg-slate-900 border-slate-700 text-indigo-300 hover:bg-indigo-500/15'
                  }`}
                >
                  فتح صفحة Pulse الكاملة <ExternalLink size={15} />
                </Link>
              </div>

              <div className={`border rounded-3xl p-5 sm:p-6 space-y-5 ${surfaces.card}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      size={16}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={articleQuery}
                      onChange={(e) => setArticleQuery(e.target.value)}
                      placeholder="ابحث في العناوين، الملخصات، أو التصنيفات..."
                      aria-label="بحث في المقالات"
                      className={`w-full border rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none ${surfaces.input}`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    {[
                      { id: 'all', label: `كل المقالات (${articlesPool.length})` },
                      { id: 'saved', label: `محفوظات حسابي (${savedArticleIds.length})` },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setArticleView(pill.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          articleView === pill.id
                            ? isLight
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                            : isLight
                            ? 'bg-slate-50 text-slate-600 border-slate-200'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>

                {articlesError ? (
                  <div className="text-center py-8 text-xs font-bold text-rose-500">
                    {articlesError}
                  </div>
                ) : articlesLoading || (overviewLoading && articlesPool.length === 0) ? (
                  renderSkeletons()
                ) : filteredArticles.length === 0 ? (
                  <div
                    className={`border border-dashed rounded-2xl p-10 text-center ${surfaces.subtle}`}
                  >
                    <Bookmark size={28} className="mx-auto mb-3 text-slate-400" />
                    <p className="text-sm font-bold text-slate-500">
                      {articleView === 'saved'
                        ? 'لم تحفظ أي مقالات في حسابك بعد.'
                        : 'لا توجد مقالات مطابقة لعبارة البحث.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredArticles.map(renderArticleCard)}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= تبويب التعلّم (Forge & Decks الحقيقية) ================= */}
          {activeTab === 'academy' && (
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
              <div>
                <h1
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  التعلّم العملي (Forge & Decks)
                </h1>
                <p className="text-sm text-slate-500 mt-1.5">
                  وصول مباشر إلى الكراش كورسات والأدلة البصرية المنشورة فعلياً على منصتك.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`border rounded-3xl p-6 space-y-4 ${surfaces.card}`}>
                  <div className="flex items-center justify-between">
                    <h2
                      className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <GraduationCap size={19} className="text-cyan-500" />
                      أحدث كراش كورسات Forge
                    </h2>
                    <Link to="/forge" className="text-xs font-bold text-cyan-500 hover:underline">
                      عرض الكل ←
                    </Link>
                  </div>

                  {recentCourses.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      لا توجد كراش كورسات منشورة حالياً.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentCourses.map((course) => (
                        <Link
                          key={course._id}
                          to={`/forge/${course._id}`}
                          className={`block border rounded-2xl p-4 transition-colors ${surfaces.subtle} ${
                            isLight ? 'hover:border-cyan-300' : 'hover:border-cyan-500/40'
                          }`}
                        >
                          <p
                            className={`text-sm font-black mb-1 ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {getArticleTitle(course)}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {getArticleExcerpt(course)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`border rounded-3xl p-6 space-y-4 ${surfaces.card}`}>
                  <div className="flex items-center justify-between">
                    <h2
                      className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <Presentation size={19} className="text-indigo-500" />
                      أحدث الكورسات التطبيقية (Decks)
                    </h2>
                    <Link to="/decks" className="text-xs font-bold text-indigo-500 hover:underline">
                      عرض الكل ←
                    </Link>
                  </div>

                  {recentDecks.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      لا توجد أدلة بصرية منشورة حالياً.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentDecks.map((deck) => (
                        <Link
                          key={deck._id}
                          to={getDeckPath(deck)}
                          className={`flex items-center gap-3 border rounded-2xl p-3.5 transition-colors ${surfaces.subtle} ${
                            isLight ? 'hover:border-indigo-300' : 'hover:border-indigo-500/40'
                          }`}
                        >
                          {deck.coverImage ? (
                            <img
                              src={deck.coverImage}
                              alt={deck.title}
                              className="w-16 h-12 rounded-xl object-cover shrink-0 border border-slate-500/20"
                            />
                          ) : (
                            <div className="w-16 h-12 rounded-xl bg-indigo-500/15 flex items-center justify-center shrink-0">
                              <Presentation size={18} className="text-indigo-400" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-black truncate ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              {deck.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {deck.modulesCount > 0 ? `${deck.modulesCount} وحدات` : deck.category}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= تبويب الفواتير والاشتراكات ================= */}
          {activeTab === 'billing' && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up">
              <div>
                <h1
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  الفواتير والاشتراكات
                </h1>
                <p className="text-sm text-slate-500 mt-1.5">
                  ملخص الحالة الحالية لتراخيصك؛ سيتم إضافة نموذج الفواتير وتذاكر الدعم في الخطوة 4.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
                  <p className="text-xs font-bold text-slate-500 mb-2">التراخيص المسجّلة</p>
                  <p
                    className={`text-2xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {totalLicensesCount}
                  </p>
                </div>
                <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
                  <p className="text-xs font-bold text-slate-500 mb-2">النشطة</p>
                  <p
                    className={`text-2xl font-black font-mono ${
                      isLight ? 'text-emerald-700' : 'text-emerald-400'
                    }`}
                  >
                    {activeLicensesCount}
                  </p>
                </div>
                <div className={`border rounded-2xl p-5 ${surfaces.card}`}>
                  <p className="text-xs font-bold text-slate-500 mb-2">الموقوفة</p>
                  <p
                    className={`text-2xl font-black font-mono ${
                      isLight ? 'text-rose-700' : 'text-rose-400'
                    }`}
                  >
                    {suspendedLicensesCount}
                  </p>
                </div>
              </div>

              <div className={`border border-dashed rounded-3xl p-8 text-center ${surfaces.card}`}>
                <LifeBuoy size={30} className="mx-auto mb-3 text-slate-400" />
                <h2
                  className={`font-['Alexandria',sans-serif] text-lg font-black mb-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  سجل الفواتير غير مرتبط بعد بجدول مدفوعات
                </h2>
                <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed mb-5">
                  لتجنب عرض أي أرقام غير حقيقية، نؤجّل جدول الفواتير وتصدير PDF حتى نضيف نموذجي
                  `Invoice` و`SupportTicket` في الخطوة 4.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('licenses')}
                  className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
                >
                  إدارة التراخيص الحالية <ArrowUpLeft size={16} />
                </button>
              </div>
            </div>
          )}

          {/* ================= تبويب إعدادات الحساب ================= */}
          {activeTab === 'settings' && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up">
              <div>
                <h1
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  إعدادات الحساب والأمان
                </h1>
                <p className="text-sm text-slate-500 mt-1.5">
                  البيانات الفعلية المخزنة لحسابك؛ نماذج التعديل وتغيير كلمة المرور ستُنفذ في الخطوة 5.
                </p>
              </div>

              <div className={`border rounded-3xl p-6 space-y-5 ${surfaces.card}`}>
                <h2
                  className={`font-['Alexandria',sans-serif] text-base font-black flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <User size={18} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  الملف الموثق
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'الاسم الكامل', value: user?.fullName || 'غير متوفر' },
                    {
                      label: 'البريد الإلكتروني',
                      value: user?.email || 'غير متوفر',
                      dir: 'ltr',
                      mono: true,
                    },
                    { label: 'اسم الشركة / الجهة', value: user?.companyName || 'غير مضاف' },
                    { label: 'نوع الحساب والصلاحية', value: getRoleLabel(role) },
                    {
                      label: 'طريقة المصادقة',
                      value: getAuthProviderLabel(user?.authProvider),
                    },
                    {
                      label: 'تاريخ الانضمام',
                      value: formatSafeDate(user?.createdAt),
                    },
                  ].map((field) => (
                    <div key={field.label} className={`border rounded-2xl p-4 ${surfaces.subtle}`}>
                      <p className="text-[11px] font-bold text-slate-500 mb-1">{field.label}</p>
                      <p
                        dir={field.dir}
                        className={`text-sm font-black ${field.mono ? 'font-mono text-right' : ''} ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {field.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Command Palette */}
      {isPaletteOpen && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/65 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setIsPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="البحث السريع في منصة XERIV"
        >
          <div
            className={`w-full max-w-xl rounded-3xl border overflow-hidden ${
              isLight
                ? 'bg-white border-slate-200 shadow-2xl shadow-slate-900/15'
                : 'bg-[#0b1120] border-slate-700 shadow-2xl shadow-black/80'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center gap-3 px-4 py-3.5 border-b ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <Search size={18} className="text-slate-400 shrink-0" />
              <input
                ref={paletteInputRef}
                type="text"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="انتقل إلى التراخيص، Pulse، Forge، Decks، Vault..."
                className={`flex-1 bg-transparent text-sm focus:outline-none ${
                  isLight
                    ? 'text-slate-900 placeholder:text-slate-400'
                    : 'text-white placeholder:text-slate-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setIsPaletteOpen(false)}
                aria-label="إغلاق البحث السريع"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {paletteResults.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  لا توجد نتائج مطابقة لعبارة "{paletteQuery}".
                </p>
              ) : (
                paletteResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsPaletteOpen(false);
                      item.onSelect();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-right transition-colors cursor-pointer ${
                      isLight ? 'hover:bg-slate-100' : 'hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-900 text-slate-300'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold truncate ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 shrink-0">
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;