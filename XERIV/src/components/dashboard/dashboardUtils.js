const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export const MEDIA_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

export const ALLOWED_TABS = new Set([
  'overview',
  'licenses',
  'reading',
  'academy',
  'billing',
  'settings',
]);

export const STORAGE_KEYS = {
  readArticles: 'xeriv_read_articles_v1',
  readArticlesSyncedPrefix: 'xeriv_read_articles_synced_v1_',
  readNotifs: 'xeriv_read_notifications_v1',
  onboardingDismissed: 'xeriv_onboarding_dismissed_v1',
  courseProgressPrefix: 'xeriv_course_progress_',
};

const SAFE_ITEM_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export const safeReadStorage = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const safeWriteStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
};

export const safeRemoveStorage = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
};

export const cleanDisplayText = (value) => String(value || '').replace(/\*/g, '').trim();

export const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${MEDIA_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

export const formatSafeDate = (value) => {
  if (!value) return 'غير محدد';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'غير محدد';
  return date.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getRelativeTimeLabel = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (diffDays <= 0) return 'اليوم';
  if (diffDays === 1) return 'أمس';
  if (diffDays < 7) return `منذ ${diffDays} أيام`;
  return formatSafeDate(value);
};

export const maskLicenseKey = (key) => {
  if (!key || typeof key !== 'string') return '••••-••••-••••';
  const clean = key.trim();
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}-••••-••••-${clean.slice(-4)}`;
};

export const getLicenseStatusMeta = (status, isLight) => {
  const isSuspended = String(status || '').toLowerCase() === 'suspended';
  if (isSuspended) {
    return {
      key: 'suspended',
      label: 'موقوف',
      badgeClass: isLight
        ? 'bg-rose-50 text-rose-700 border border-rose-200'
        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
    };
  }
  return {
    key: 'active',
    label: 'نشط',
    badgeClass: isLight
      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  };
};

// === أدوات مقالات Pulse ===

export const getArticleTitle = (art) =>
  cleanDisplayText(art?.articleTitle || art?.title) || 'بدون عنوان';

export const getArticleExcerpt = (art) =>
  cleanDisplayText(art?.articleExcerpt || art?.excerpt || '');

export const getArticleTags = (art) => {
  if (!Array.isArray(art?.tags)) return [];
  const seen = new Set();
  const out = [];
  for (const tag of art.tags) {
    const clean = String(tag || '').trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    out.push(clean);
  }
  return out;
};

export const getArticleReadMinutes = (art) => {
  const raw = Number(art?.readingTime);
  if (Number.isFinite(raw) && raw > 0) return Math.round(raw);
  const sectionsLen =
    Number(art?.sectionsCount) || (Array.isArray(art?.sections) ? art.sections.length : 0);
  if (sectionsLen > 0) return Math.max(4, sectionsLen * 2);
  return getArticleExcerpt(art).length > 180 ? 7 : 5;
};

export const hasCompletedReadMigration = (userId) => {
  if (!userId) return true;
  return Boolean(safeReadStorage(`${STORAGE_KEYS.readArticlesSyncedPrefix}${userId}`, false));
};

export const markReadMigrationComplete = (userId) => {
  if (!userId) return;
  safeWriteStorage(`${STORAGE_KEYS.readArticlesSyncedPrefix}${userId}`, true);
};

export const clearLegacyReadArticles = () => {
  safeRemoveStorage(STORAGE_KEYS.readArticles);
};

// === أدوات Forge & Decks وتتبع التقدّم المتوافق مع Decks.jsx ===

export const getDeckPath = (deck) => {
  if (deck?.url && typeof deck.url === 'string' && deck.url.startsWith('/')) {
    return deck.url;
  }
  return `/decks/${deck?._id || deck?.slug}`;
};

export const getAcademyItemPath = (item) => {
  if (item?.url && typeof item.url === 'string' && item.url.startsWith('/')) {
    return item.url;
  }
  if (item?.source === 'forge' || item?.itemType === 'course') {
    return `/forge/${item?._id}`;
  }
  return `/decks/${item?._id || item?.slug}`;
};

export const getAcademyTypeMeta = (item, isLight) => {
  const subtype = item?.subtype || item?.studioType || '';
  if (subtype === 'business_saas') {
    return {
      key: 'business_saas',
      label: 'SaaS & Revenue Lab',
      shortLabel: 'SaaS',
      badgeClass: isLight
        ? 'bg-amber-50 text-amber-800 border border-amber-200'
        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
      accentText: isLight ? 'text-amber-700' : 'text-amber-400',
    };
  }
  if (subtype === 'roadmap_steps') {
    return {
      key: 'roadmap_steps',
      label: 'خريطة تنفيذ تقنية',
      shortLabel: 'Forge',
      badgeClass: isLight
        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
      accentText: isLight ? 'text-emerald-700' : 'text-emerald-400',
    };
  }
  if (subtype === 'deck_course' || item?.isCourse) {
    return {
      key: 'deck_course',
      label: 'كورس تطبيقي (Decks)',
      shortLabel: 'كورس بصري',
      badgeClass: isLight
        ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30',
      accentText: isLight ? 'text-cyan-700' : 'text-cyan-400',
    };
  }
  return {
    key: 'visual_deck',
    label: 'دليل بصري (Deck)',
    shortLabel: 'دليل بصري',
    badgeClass: isLight
      ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
      : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30',
    accentText: isLight ? 'text-indigo-700' : 'text-indigo-400',
  };
};

export const getProgressStatusMeta = (progress, isLight) => {
  const total = Number(progress?.totalModules) || 0;
  const pct = Number(progress?.percent) || 0;
  const doneCount = Array.isArray(progress?.completedModules)
    ? progress.completedModules.length
    : 0;

  if (total <= 0) {
    return {
      key: 'untrackable',
      label: 'قراءة مرجعية',
      badgeClass: isLight
        ? 'bg-slate-100 text-slate-600 border border-slate-200'
        : 'bg-slate-800/80 text-slate-400 border border-slate-700',
    };
  }
  if (pct >= 100) {
    return {
      key: 'completed',
      label: 'مكتمل 100%',
      badgeClass: isLight
        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    };
  }
  if (doneCount > 0) {
    return {
      key: 'in_progress',
      label: `قيد التعلّم (${pct}%)`,
      badgeClass: isLight
        ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30',
    };
  }
  return {
    key: 'not_started',
    label: 'لم يبدأ بعد',
    badgeClass: isLight
      ? 'bg-slate-100 text-slate-600 border border-slate-200'
      : 'bg-slate-800/70 text-slate-400 border border-slate-700',
  };
};

export const sanitizeModuleList = (rawIndexes, totalModules = 0) => {
  if (!Array.isArray(rawIndexes)) return [];
  const unique = new Set();
  for (const val of rawIndexes) {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 0) continue;
    if (totalModules > 0 && num >= totalModules) continue;
    unique.add(num);
  }
  return Array.from(unique).sort((a, b) => a - b);
};

// قراءة كل إدخالات xeriv_course_progress_* من localStorage لمزامنتها عند الحاجة فقط
export const readLocalCourseProgressEntries = () => {
  const results = [];
  try {
    const prefix = STORAGE_KEYS.courseProgressPrefix;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;

      const itemId = key.slice(prefix.length).trim();
      if (!SAFE_ITEM_ID_RE.test(itemId)) continue;

      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const completedModules = sanitizeModuleList(parsed?.completedModules, 0);
      if (completedModules.length === 0) continue;

      results.push({ itemId, completedModules });
    }
  } catch {
    return [];
  }
  return results;
};

// إرجاع العناصر المحلية التي تحتوي وحدات جديدة غير محفوظة بعد على الخادم
export const computePendingCourseProgressSync = (localEntries = [], serverProgress = []) => {
  const serverByKey = new Map();
  (Array.isArray(serverProgress) ? serverProgress : []).forEach((p) => {
    if (p?.itemId) serverByKey.set(String(p.itemId), p);
    if (p?.itemSlug) serverByKey.set(String(p.itemSlug), p);
  });

  return localEntries.filter((localItem) => {
    const existing = serverByKey.get(localItem.itemId);
    if (!existing) return true;
    const serverSet = new Set(
      Array.isArray(existing.completedModules)
        ? existing.completedModules.map((n) => Number(n))
        : []
    );
    return localItem.completedModules.some((idx) => !serverSet.has(idx));
  });
};

// مرآة محلية مطابقة تماماً لصيغة Decks.jsx ({ completedModules: [...] })
export const writeLocalCourseProgressMirror = (
  itemId,
  completedModules,
  totalModules = 0,
  aliases = []
) => {
  const sanitized = sanitizeModuleList(completedModules, totalModules);
  const percent =
    totalModules > 0 ? Math.min(100, Math.round((sanitized.length / totalModules) * 100)) : 0;

  const payload = {
    completedModules: sanitized,
    totalModules,
    percent,
    updatedAt: new Date().toISOString(),
  };

  const keys = Array.from(new Set([itemId, ...(Array.isArray(aliases) ? aliases : [])]))
    .map((k) => String(k || '').trim())
    .filter((k) => SAFE_ITEM_ID_RE.test(k));

  keys.forEach((key) => {
    safeWriteStorage(`${STORAGE_KEYS.courseProgressPrefix}${key}`, payload);
  });
};

export const mirrorAllCourseProgressToLocal = (courseProgressList = []) => {
  if (!Array.isArray(courseProgressList)) return;
  courseProgressList.forEach((entry) => {
    if (!entry?.itemId) return;
    writeLocalCourseProgressMirror(
      entry.itemId,
      entry.completedModules,
      Number(entry.totalModules) || 0,
      entry.itemSlug ? [entry.itemSlug] : []
    );
  });
};

export const computeAcademySummaryFromItems = (items = []) => {
  let startedCount = 0;
  let completedCount = 0;
  let pctSum = 0;
  let resumeItem = null;

  items.forEach((item) => {
    const progress = item?.progress;
    const total = Number(item?.modulesCount ?? progress?.totalModules) || 0;
    const done = Array.isArray(progress?.completedModules) ? progress.completedModules : [];
    const percent = total > 0 ? Math.min(100, Math.round((done.length / total) * 100)) : 0;
    const isStarted = done.length > 0;
    const isCompleted = total > 0 && percent >= 100;

    if (isStarted) {
      startedCount += 1;
      pctSum += percent;
    }
    if (isCompleted) completedCount += 1;

    if (isStarted && !isCompleted) {
      const tEntry = progress?.lastAccessedAt ? new Date(progress.lastAccessedAt).getTime() : 0;
      const tResume = resumeItem?._lastTs ?? -1;
      if (tEntry > tResume) {
        resumeItem = {
          _id: item._id,
          title: item.title,
          url: getAcademyItemPath(item),
          source: item.source,
          percent,
          completedCount: done.length,
          totalModules: total,
          _lastTs: tEntry,
        };
      }
    }
  });

  if (resumeItem) delete resumeItem._lastTs;

  return {
    totalItems: items.length,
    forgeCoursesCount: items.filter((i) => i.source === 'forge').length,
    decksCoursesCount: items.filter((i) => i.subtype === 'deck_course').length,
    visualDecksCount: items.filter((i) => i.subtype === 'visual_deck').length,
    trackableCount: items.filter((i) => (Number(i.modulesCount) || 0) > 0).length,
    startedCount,
    completedCount,
    avgProgress: startedCount > 0 ? Math.round(pctSum / startedCount) : 0,
    resumeItem,
  };
};

// === أدوات الحساب والرتب والتراخيص ===

export const getAuthProviderLabel = (provider) => {
  if (provider === 'google') return 'Google OAuth';
  if (provider === 'hybrid') return 'بريد إلكتروني + Google';
  return 'بريد إلكتروني وكلمة مرور';
};

export const getRoleLabel = (role) => {
  if (role === 'superadmin') return 'مدير أعلى (Super Admin)';
  if (role === 'admin') return 'مدير (Admin)';
  return 'عميل / شريك (Client)';
};

export const RANK_TIERS = [
  { level: 1, title: 'عضو مبتدئ', minExp: 0, maxExp: 250 },
  { level: 2, title: 'مستكشف أنظمة', minExp: 250, maxExp: 600 },
  { level: 3, title: 'محترف تشغيل', minExp: 600, maxExp: 1200 },
  { level: 4, title: 'شريك متقدم', minExp: 1200, maxExp: 2500 },
  { level: 5, title: 'مهندس XERIV', minExp: 2500, maxExp: 5000 },
];

export const computeRank = (exp) => {
  const safeExp = Math.max(0, Number.isFinite(exp) ? exp : 0);
  const current =
    [...RANK_TIERS].reverse().find((tier) => safeExp >= tier.minExp) || RANK_TIERS[0];
  const isMaxTier =
    current.level === RANK_TIERS[RANK_TIERS.length - 1].level && safeExp >= current.maxExp;
  const span = Math.max(1, current.maxExp - current.minExp);
  const progressPercent = isMaxTier
    ? 100
    : Math.min(100, Math.round(((safeExp - current.minExp) / span) * 100));
  const expToNext = isMaxTier ? 0 : Math.max(0, current.maxExp - safeExp);

  return { ...current, safeExp, progressPercent, expToNext, isMaxTier };
};

export const copyTextSafely = async (text) => {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

export const buildLicenseSupportText = (license, user) => {
  const statusLabel = license?.status === 'suspended' ? 'موقوف' : 'نشط';
  return [
    'طلب دعم / تحقق من ترخيص XERIV',
    `النظام: ${license?.systemName || 'غير محدد'}`,
    `المفتاح (مقنّع): ${maskLicenseKey(license?.licenseKey)}`,
    `الحالة الحالية: ${statusLabel}`,
    `تاريخ الإصدار: ${formatSafeDate(license?.issuedAt)}`,
    `العميل: ${user?.fullName || 'غير محدد'}`,
    `البريد الإلكتروني: ${user?.email || 'غير محدد'}`,
    user?.companyName ? `الشركة: ${user.companyName}` : null,
  ]
    .filter(Boolean)
    .join('\n');
};

const safeCsvCell = (value) => {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

export const exportLicensesToCsv = (licenses = [], { includeFullKeys = false } = {}) => {
  const headers = ['النظام', 'مفتاح الترخيص', 'الحالة', 'تاريخ الإصدار', 'التصنيف'];
  const rows = licenses.map((lic) => [
    lic.systemName || 'نظام XERIV',
    includeFullKeys ? lic.licenseKey || '' : maskLicenseKey(lic.licenseKey),
    lic.status === 'suspended' ? 'موقوف' : 'نشط',
    formatSafeDate(lic.issuedAt),
    lic.matchedSystem?.category || 'غير مصنف',
  ]);

  const csvBody = [headers, ...rows]
    .map((row) => row.map(safeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `xeriv-licenses-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getSurfaceClasses = (isLight) => ({
  card: isLight
    ? 'bg-white border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.04)]'
    : 'bg-[#0b1120]/85 border-slate-800/90 shadow-xl',
  subtle: isLight
    ? 'bg-slate-50 border-slate-200/80'
    : 'bg-slate-900/60 border-slate-800/80',
  input: isLight
    ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-600'
    : 'bg-slate-900 border-slate-800 text-white focus:border-cyan-500/50',
});