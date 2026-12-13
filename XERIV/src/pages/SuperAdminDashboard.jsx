import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  BookOpen,
  Compass,
  Layers,
  Cpu,
  Key,
  Activity,
  Plus,
  Edit3,
  Trash2,
  Pin,
  ExternalLink,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Lock,
  Unlock,
  Award,
  Terminal
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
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
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CoverThumbnail = ({
  src,
  alt,
  fallbackIcon: FallbackIcon,
  accentClass = 'text-cyan-400 border-slate-800',
  isLight = false
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (resolved && !failed) {
    return (
      <div
        className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border shrink-0 ${
          isLight ? 'border-slate-200 bg-slate-100' : 'border-slate-700/80 bg-[#060913]'
        }`}
      >
        <img
          src={resolved}
          alt={alt || 'غلاف المحتوى'}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl border flex items-center justify-center shrink-0 ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#060913]'
      } ${accentClass}`}
    >
      <FallbackIcon className="w-6 h-6 opacity-75" />
    </div>
  );
};

const isCrashCourseItem = (item) =>
  item?.contentType === 'crash_course' ||
  item?.studioType === 'business_saas' ||
  item?.studioType === 'roadmap_steps' ||
  Boolean(item?.courseBlueprint);

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('forge');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState({ type: '', text: '' });

  const [stats, setStats] = useState({
    totalUsers: 0,
    adminsCount: 0,
    totalArticles: 0,
    totalCrashCourses: 0,
    totalDecks: 0,
    totalSystems: 0,
    totalLicenses: 0
  });
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [decks, setDecks] = useState([]);
  const [systems, setSystems] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [busyId, setBusyId] = useState('');

  const [showSystemModal, setShowSystemModal] = useState(false);
  const [editingSystemId, setEditingSystemId] = useState('');
  const [systemForm, setSystemForm] = useState({
    title: '',
    category: 'أنظمة ERP وإدارة المؤسسات',
    desc: '',
    results: '',
    tech: 'Node.js, React, MongoDB',
    iconType: 'erp'
  });

  const [selectedUserModal, setSelectedUserModal] = useState(null);
  const [userManageForm, setUserManageForm] = useState({
    exp: 0,
    companyName: '',
    newPassword: '',
    licenseSystemName: ''
  });

  const getToken = () =>
    localStorage.getItem('token') || localStorage.getItem('xeriv_token') || '';

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`
  });

  const showFeedback = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4000);
  };

  const fetchOverview = async () => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const meRes = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const meData = await meRes.json();
      if (!meData.success || meData.user?.role !== 'superadmin') {
        navigate('/admin');
        return;
      }
      setCurrentUser(meData.user);

      const res = await fetch(`${API_URL}/super-admin/overview`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'فشل تحميل بيانات القيادة المركزية.');
      }

      setStats(data.stats || {});
      setUsers(Array.isArray(data.users) ? data.users : []);
      setArticles(Array.isArray(data.articles) ? data.articles : []);
      setDecks(Array.isArray(data.decks) ? data.decks : []);
      setSystems(Array.isArray(data.systems) ? data.systems : []);
      setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
    } catch (err) {
      showFeedback('error', err.message || 'تعذر الاتصال بالخادم.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const forgeCourses = useMemo(
    () => articles.filter((a) => isCrashCourseItem(a)),
    [articles]
  );
  const pulseArticles = useMemo(
    () => articles.filter((a) => !isCrashCourseItem(a)),
    [articles]
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredForge = useMemo(() => {
    if (!normalizedSearch) return forgeCourses;
    return forgeCourses.filter(
      (c) =>
        (c.articleTitle || '').toLowerCase().includes(normalizedSearch) ||
        (c.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (c.category || '').toLowerCase().includes(normalizedSearch)
    );
  }, [forgeCourses, normalizedSearch]);

  const filteredPulse = useMemo(() => {
    if (!normalizedSearch) return pulseArticles;
    return pulseArticles.filter(
      (a) =>
        (a.articleTitle || '').toLowerCase().includes(normalizedSearch) ||
        (a.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (a.category || '').toLowerCase().includes(normalizedSearch)
    );
  }, [pulseArticles, normalizedSearch]);

  const filteredDecks = useMemo(() => {
    if (!normalizedSearch) return decks;
    return decks.filter(
      (d) =>
        (d.articleTitle || d.title || '').toLowerCase().includes(normalizedSearch) ||
        (d.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (d.triggerKeyword || '').toLowerCase().includes(normalizedSearch)
    );
  }, [decks, normalizedSearch]);

  const filteredUsers = useMemo(() => {
    if (!normalizedSearch) return users;
    return users.filter(
      (u) =>
        (u.fullName || '').toLowerCase().includes(normalizedSearch) ||
        (u.email || '').toLowerCase().includes(normalizedSearch) ||
        (u.companyName || '').toLowerCase().includes(normalizedSearch)
    );
  }, [users, normalizedSearch]);

  const handleToggleFeatureArticle = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/articles/${id}/feature`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isFeatured ? 'تم تثبيت المحتوى في الصدارة.' : 'تم إلغاء التثبيت.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تحديث التثبيت.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleFeatureDeck = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/decks/${id}/feature`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isFeatured
          ? 'تم تثبيت الكورس التطبيقي في الصدارة.'
          : 'تم إلغاء تثبيت الكورس.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تحديث تثبيت الكورس.');
    } finally {
      setBusyId('');
    }
  };

  const handleReassignAuthor = async (item, newAuthorId, isDeck = false) => {
    setBusyId(item._id);
    try {
      const endpoint = isDeck
        ? `${API_URL}/content/decks/${item._id}`
        : `${API_URL}/content/articles/${item._id}`;

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ authorId: newAuthorId })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم تحديث إسناد المؤلف بنجاح.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير المؤلف.');
    } finally {
      setBusyId('');
    }
  };

  const handleEnrichDeck = async (deckId) => {
    setBusyId(deckId);
    try {
      const res = await fetch(`${API_URL}/content/decks/${deckId}/enrich`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ force: true })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم إعادة توليد وتعميق وحدات الكورس بالذكاء الاصطناعي.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'تعذر توليد التفاصيل الهندسية.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteArticle = async (id, title) => {
    if (!window.confirm(`هل أنت متأكد من حذف "${title}" نهائياً؟`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/content/articles/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف المحتوى نهائياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل الحذف.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteDeck = async (id, title) => {
    if (!window.confirm(`هل أنت متأكد من حذف الكورس التطبيقي "${title}" نهائياً؟`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/decks/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف الكورس التطبيقي سيادياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف الكورس التطبيقي.');
    } finally {
      setBusyId('');
    }
  };

  const openNewSystemModal = () => {
    setEditingSystemId('');
    setSystemForm({
      title: '',
      category: 'أنظمة ERP وإدارة المؤسسات',
      desc: '',
      results: '',
      tech: 'Node.js, React, MongoDB',
      iconType: 'erp'
    });
    setShowSystemModal(true);
  };

  const openEditSystemModal = (sys) => {
    setEditingSystemId(sys._id);
    setSystemForm({
      title: sys.title || '',
      category: sys.category || '',
      desc: sys.desc || '',
      results: sys.results || '',
      tech: Array.isArray(sys.tech) ? sys.tech.join(', ') : sys.tech || '',
      iconType: sys.iconType || 'erp'
    });
    setShowSystemModal(true);
  };

  const handleSaveSystem = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingSystemId
        ? `${API_URL}/content/systems/${editingSystemId}`
        : `${API_URL}/content/systems`;
      const method = editingSystemId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(systemForm)
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setShowSystemModal(false);
      showFeedback(
        'success',
        editingSystemId ? 'تم تحديث النظام البرمجي.' : 'تم إطلاق النظام البرمجي الجديد.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'تعذر حفظ النظام.');
    }
  };

  const handleDeleteSystem = async (id, title) => {
    if (!window.confirm(`حذف النظام البرمجي "${title}"؟`)) return;
    try {
      const res = await fetch(`${API_URL}/content/systems/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف النظام البرمجي.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف النظام.');
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', `تم تحديث رتبة الحساب إلى ${newRole}.`);
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير الرتبة.');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isActive ? 'تم إعادة تفعيل الحساب.' : 'تم تجميد الحساب.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير حالة الحساب.');
    }
  };

  const handleDeleteUser = async (userId, email) => {
    if (!window.confirm(`حذف الحساب (${email}) نهائياً؟ لا يمكن التراجع عن هذا الإجراء.`))
      return;
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف الحساب نهائياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف الحساب.');
    }
  };

  const openUserModal = (userObj) => {
    setSelectedUserModal(userObj);
    setUserManageForm({
      exp: userObj.exp || 0,
      companyName: userObj.companyName || '',
      newPassword: '',
      licenseSystemName: ''
    });
  };

  const handleSaveUserManage = async (e) => {
    e.preventDefault();
    if (!selectedUserModal) return;
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${selectedUserModal._id}/manage`,
        {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({
            exp: userManageForm.exp,
            companyName: userManageForm.companyName,
            newPassword: userManageForm.newPassword
          })
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم تحديث بيانات الحساب السيادية.');
      setSelectedUserModal(null);
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل التحديث.');
    }
  };

  const handleIssueLicense = async () => {
    if (!selectedUserModal || !userManageForm.licenseSystemName.trim()) return;
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${selectedUserModal._id}/licenses`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ systemName: userManageForm.licenseSystemName.trim() })
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', `تم إصدار المفتاح: ${data.licenseKey}`);
      setUserManageForm((prev) => ({ ...prev, licenseSystemName: '' }));
      await fetchOverview();
      const updatedRes = await fetch(`${API_URL}/super-admin/overview`, {
        headers: getHeaders()
      });
      const updatedData = await updatedRes.json();
      if (updatedData.success) {
        const refreshedUser = updatedData.users.find(
          (u) => u._id === selectedUserModal._id
        );
        if (refreshedUser) setSelectedUserModal(refreshedUser);
      }
    } catch (err) {
      showFeedback('error', err.message || 'فشل إصدار الترخيص.');
    }
  };

  const handleRevokeLicense = async (userId, licenseId) => {
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${userId}/licenses/${licenseId}`,
        {
          method: 'DELETE',
          headers: getHeaders()
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم سحب وإلغاء الترخيص.');
      await fetchOverview();
      setSelectedUserModal((prev) =>
        prev
          ? {
              ...prev,
              licenses: (prev.licenses || []).filter((l) => l._id !== licenseId)
            }
          : null
      );
    } catch (err) {
      showFeedback('error', err.message || 'فشل سحب الترخيص.');
    }
  };

  const cardSurface = isLight
    ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
    : 'bg-[#0B1120] border-slate-800/90';

  const inputSurface = isLight
    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
    : 'bg-[#060913] border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500';

  if (loading) {
    return (
      <div
        dir="rtl"
        className={`min-h-screen flex items-center justify-center font-['Readex_Pro',sans-serif] transition-colors ${
          isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#060913] text-slate-200'
        }`}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
          <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            جاري تهيئة غرفة القيادة السيادية XERIV...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className={`min-h-screen pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#060913] text-slate-100'
      }`}
    >
      {/* الرأس السيادي */}
      <header
        className={`border-b pt-28 pb-6 px-4 sm:px-8 transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.03)]'
            : 'bg-[#080D1B] border-slate-800/90'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`p-3 rounded-2xl border ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}
              >
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      isLight
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    SOVEREIGN COMMAND CENTER
                  </span>
                  <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مرحباً، {currentUser?.fullName}
                  </span>
                </div>
                <h1
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black mt-1 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  لوحة القيادة السيادية الشاملة (Super Admin)
                </h1>
              </div>
            </div>

            {/* أزرار الإنشاء السريع للمسارات الثلاثة */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/studio?type=crash_course"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition"
              >
                <Compass className="w-4 h-4" />
                <span>+ كراش كورس Forge</span>
              </Link>
              <Link
                to="/studio?type=deck"
                className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-purple-500/20 transition"
              >
                <Layers className="w-4 h-4" />
                <span>+ كورس تطبيقي Deck</span>
              </Link>
              <Link
                to="/studio?type=article"
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition"
              >
                <Plus className="w-4 h-4" />
                <span>+ مقال Pulse</span>
              </Link>
            </div>
          </div>

          {/* بطاقات الإحصائيات الشاملة */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-[#0B1120] border-emerald-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                <span className="text-xs font-bold">كراش كورسات Forge</span>
                <Compass className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {forgeCourses.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-purple-50/50 border-purple-200'
                  : 'bg-[#0B1120] border-purple-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-purple-700' : 'text-purple-400'
                }`}
              >
                <span className="text-xs font-bold">كورسات Decks</span>
                <Layers className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {decks.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-cyan-50/50 border-cyan-200'
                  : 'bg-[#0B1120] border-cyan-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                <span className="text-xs font-bold">مقالات Pulse</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {pulseArticles.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-blue-700' : 'text-blue-400'
                }`}
              >
                <span className="text-xs font-bold">الأنظمة البرمجية</span>
                <Cpu className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {systems.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                <span className="text-xs font-bold">الحسابات</span>
                <Users className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {stats.totalUsers || users.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-rose-700' : 'text-rose-400'
                }`}
              >
                <span className="text-xs font-bold">التراخيص B2B</span>
                <Key className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {stats.totalLicenses || 0}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* إشعار العمليات */}
        {toast.text && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm ${
              toast.type === 'error'
                ? isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className={`w-5 h-5 shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
            ) : (
              <CheckCircle2 className={`w-5 h-5 shrink-0 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* شريط التبويبات والبحث */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 p-3 rounded-2xl border ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-xs'
              : 'bg-[#0B1120] border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setActiveTab('forge')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'forge'
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>كراش كورسات Forge ({forgeCourses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('decks')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'decks'
                  ? 'bg-purple-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>الكورسات التطبيقية Decks ({decks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-cyan-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>مقالات Pulse ({pulseArticles.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('systems')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'systems'
                  ? 'bg-blue-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>الأنظمة ({systems.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>الحسابات والتراخيص ({users.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'audit'
                  ? isLight
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-200 text-slate-950'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>سجل الرقابة</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالعنوان، المؤلف، أو الوسم..."
              className={`w-full pr-10 pl-4 py-2 rounded-xl border text-xs focus:outline-none ${inputSurface}`}
            />
          </div>
        </div>

        {/* 1. تبويب كراش كورسات Forge */}
        {activeTab === 'forge' && (
          <section className="space-y-4">
            {filteredForge.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <Compass className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد كراش كورسات Forge مطابقة حالياً.
                </p>
                <Link
                  to="/studio?type=crash_course"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء أول كراش كورس في Forge</span>
                </Link>
              </div>
            ) : (
              filteredForge.map((course) => {
                const phasesCount =
                  course.courseBlueprint?.phases?.length ||
                  course.sections?.length ||
                  0;
                return (
                  <div
                    key={course._id}
                    className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                      isLight ? 'hover:border-emerald-400' : 'hover:border-emerald-500/40'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <CoverThumbnail
                        src={course.coverImage}
                        alt={course.articleTitle}
                        fallbackIcon={Compass}
                        accentClass={
                          isLight
                            ? 'text-emerald-700 border-emerald-200'
                            : 'text-emerald-400 border-emerald-500/20'
                        }
                        isLight={isLight}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {course.isFeatured && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                                isLight
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              مثبت في الصدارة
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isLight
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {course.studioType === 'roadmap_steps'
                              ? 'خارطة تنفيذ'
                              : 'نظام SaaS متكامل'}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] ${
                              isLight
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {phasesCount} مراحل تنفيذية
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              course.status === 'draft'
                                ? isLight
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-rose-500/15 text-rose-300'
                                : isLight
                                ? 'bg-cyan-50 text-cyan-800'
                                : 'bg-cyan-500/10 text-cyan-300'
                            }`}
                          >
                            {course.status === 'draft' ? 'مسودة' : 'منشور'}
                          </span>
                        </div>

                        <h3
                          className={`font-['Alexandria',sans-serif] text-lg font-black ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {course.articleTitle}
                        </h3>

                        <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {course.articleExcerpt}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                            <UserCheck className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                            <span>المؤلف:</span>
                          </span>
                          <select
                            value={
                              typeof course.author === 'object'
                                ? course.author?._id || 'autofactory'
                                : course.author || 'autofactory'
                            }
                            disabled={busyId === course._id}
                            onChange={(e) =>
                              handleReassignAuthor(
                                course,
                                e.target.value,
                                false
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                          >
                            <option value="autofactory">
                              XERIV AutoFactory
                            </option>
                            {users.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.fullName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/forge/${course._id}`}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                          isLight
                            ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/studio?edit=${course._id}&type=crash_course`,
                            { state: { editItem: course } }
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                            : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل المنهج</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === course._id}
                        onClick={() =>
                          handleToggleFeatureArticle(course._id)
                        }
                        className={`p-2 rounded-xl border transition cursor-pointer ${
                          course.isFeatured
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                        }`}
                        title="تثبيت في الصدارة"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={busyId === course._id}
                        onClick={() =>
                          handleDeleteArticle(
                            course._id,
                            course.articleTitle
                          )
                        }
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف نهائي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* 2. تبويب الكورسات التطبيقية المتدرجة (Decks) */}
        {activeTab === 'decks' && (
          <section className="space-y-4">
            {filteredDecks.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <Layers className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد كورسات تطبيقية (Decks) مطابقة حالياً.
                </p>
                <Link
                  to="/studio?type=deck"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء كورس تطبيقي جديد</span>
                </Link>
              </div>
            ) : (
              filteredDecks.map((deck) => {
                const modulesCount =
                  deck.modulesCount ||
                  deck.course?.modules?.length ||
                  deck.slides?.length ||
                  0;
                return (
                  <div
                    key={deck._id}
                    className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                      isLight ? 'hover:border-purple-400' : 'hover:border-purple-500/40'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <CoverThumbnail
                        src={
                          deck.coverImage ||
                          deck.course?.hero?.coverImage ||
                          deck.images?.[0]
                        }
                        alt={deck.articleTitle || deck.title}
                        fallbackIcon={Layers}
                        accentClass={
                          isLight
                            ? 'text-purple-700 border-purple-200'
                            : 'text-purple-400 border-purple-500/20'
                        }
                        isLight={isLight}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {deck.isFeatured && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                                isLight
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              مثبت في الصدارة
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isLight
                                ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                : 'bg-purple-500/15 text-purple-300'
                            }`}
                          >
                            {modulesCount} وحدات تطبيقية
                          </span>
                          {deck.triggerKeyword && (
                            <span
                              dir="ltr"
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] ${
                                isLight
                                  ? 'bg-slate-100 text-cyan-800'
                                  : 'bg-slate-800 text-cyan-300'
                              }`}
                            >
                              #{deck.triggerKeyword}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              deck.status === 'draft'
                                ? isLight
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-rose-500/15 text-rose-300'
                                : isLight
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-emerald-500/10 text-emerald-300'
                            }`}
                          >
                            {deck.status === 'draft' ? 'مسودة' : 'منشور'}
                          </span>
                        </div>

                        <h3
                          className={`font-['Alexandria',sans-serif] text-lg font-black ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {deck.articleTitle || deck.title}
                        </h3>

                        <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {deck.articleExcerpt || deck.excerpt}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                            <UserCheck className={`w-3.5 h-3.5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                            <span>المؤلف:</span>
                          </span>
                          <select
                            value={
                              typeof deck.author === 'object'
                                ? deck.author?._id || 'autofactory'
                                : deck.author || 'autofactory'
                            }
                            disabled={busyId === deck._id}
                            onChange={(e) =>
                              handleReassignAuthor(
                                deck,
                                e.target.value,
                                true
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                          >
                            <option value="autofactory">
                              XERIV AutoFactory
                            </option>
                            {users.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.fullName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/decks/${deck._id}`}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                          isLight
                            ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/studio?edit=${deck._id}&type=deck`,
                            { state: { editItem: deck } }
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800'
                            : 'bg-purple-500/15 hover:bg-purple-500/25 border-purple-500/30 text-purple-300'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل الوحدات</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() => handleEnrichDeck(deck._id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                            : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
                        }`}
                        title="تعميق وإثراء الشروحات بالذكاء الاصطناعي"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            busyId === deck._id ? 'animate-spin' : ''
                          }`}
                        />
                        <span>AI إثراء</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() => handleToggleFeatureDeck(deck._id)}
                        className={`p-2 rounded-xl border transition cursor-pointer ${
                          deck.isFeatured
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                        }`}
                        title="تثبيت في الصدارة"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() =>
                          handleDeleteDeck(
                            deck._id,
                            deck.articleTitle || deck.title
                          )
                        }
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف نهائي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* 3. تبويب مقالات Pulse */}
        {activeTab === 'articles' && (
          <section className="space-y-4">
            {filteredPulse.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <BookOpen className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد مقالات Pulse مطابقة حالياً.
                </p>
              </div>
            ) : (
              filteredPulse.map((art) => (
                <div
                  key={art._id}
                  className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                    isLight ? 'hover:border-cyan-400' : 'hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <CoverThumbnail
                      src={art.coverImage}
                      alt={art.articleTitle}
                      fallbackIcon={BookOpen}
                      accentClass={
                        isLight
                          ? 'text-cyan-700 border-cyan-200'
                          : 'text-cyan-400 border-cyan-500/20'
                      }
                      isLight={isLight}
                    />
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {art.isFeatured && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                              isLight
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            مثبت في الصدارة
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isLight
                              ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                              : 'bg-cyan-500/15 text-cyan-300'
                          }`}
                        >
                          {art.category}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {art.readingTime || 5} دقائق قراءة
                        </span>
                      </div>

                      <h3
                        className={`font-['Alexandria',sans-serif] text-lg font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {art.articleTitle}
                      </h3>

                      <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        {art.articleExcerpt}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                        <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>المؤلف:</span>
                        <select
                          value={
                            typeof art.author === 'object'
                              ? art.author?._id || 'autofactory'
                              : art.author || 'autofactory'
                          }
                          disabled={busyId === art._id}
                          onChange={(e) =>
                            handleReassignAuthor(
                              art,
                              e.target.value,
                              false
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                        >
                          <option value="autofactory">
                            XERIV AutoFactory
                          </option>
                          {users.map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/article/${art._id}`}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                        isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>معاينة</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/studio?edit=${art._id}&type=article`,
                          { state: { editItem: art } }
                        )
                      }
                      className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                        isLight
                          ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                          : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === art._id}
                      onClick={() => handleToggleFeatureArticle(art._id)}
                      className={`p-2 rounded-xl border transition cursor-pointer ${
                        art.isFeatured
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      disabled={busyId === art._id}
                      onClick={() =>
                        handleDeleteArticle(art._id, art.articleTitle)
                      }
                      className={`p-2 rounded-xl border cursor-pointer transition ${
                        isLight
                          ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                          : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* 4. تبويب الأنظمة البرمجية (Systems) */}
        {activeTab === 'systems' && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openNewSystemModal}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>إطلاق نظام برمجي جديد</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {systems.map((sys) => (
                <div
                  key={sys._id}
                  className={`p-5 rounded-2xl border space-y-3 ${cardSurface}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className={`text-xs font-bold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                        {sys.category}
                      </span>
                      <h3
                        className={`font-['Alexandria',sans-serif] text-lg font-black mt-0.5 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {sys.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSystemModal(sys)}
                        className={`p-2 rounded-xl cursor-pointer transition ${
                          isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-cyan-700'
                            : 'bg-slate-800 hover:bg-slate-700 text-cyan-300'
                        }`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteSystem(sys._id, sys.title)
                        }
                        className={`p-2 rounded-xl cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {sys.desc}
                  </p>
                  <p className={`text-xs font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    الأثر المحقق: {sys.results}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. تبويب الحسابات والتراخيص B2B */}
        {activeTab === 'users' && (
          <section className="space-y-3">
            {filteredUsers.map((u) => (
              <div
                key={u._id}
                className={`p-5 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface}`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-['Alexandria',sans-serif] font-black text-base ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {u.fullName}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        u.role === 'superadmin'
                          ? isLight
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : u.role === 'admin'
                          ? isLight
                            ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                            : 'bg-cyan-500/20 text-cyan-300'
                          : isLight
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                    {u.isActive === false && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isLight ? 'bg-rose-50 text-rose-700' : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        حساب مجمد
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {u.email} {u.companyName ? `• ${u.companyName}` : ''} •{' '}
                    <span className={`font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                      {u.exp || 0} EXP
                    </span>{' '}
                    • التراخيص النشطة: {u.licenses?.length || 0}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={u.role}
                    disabled={u._id === currentUser?._id}
                    onChange={(e) =>
                      handleChangeUserRole(u._id, e.target.value)
                    }
                    className={`px-3 py-2 rounded-xl border text-xs font-bold ${inputSurface}`}
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                    <option value="superadmin">Super Admin</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openUserModal(u)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                      isLight
                        ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                        : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/30 text-amber-300'
                    }`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>إدارة والتراخيص</span>
                  </button>

                  {u._id !== currentUser?._id && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u._id)}
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-amber-300'
                        }`}
                        title={
                          u.isActive === false
                            ? 'إعادة تفعيل'
                            : 'تجميد الحساب'
                        }
                      >
                        {u.isActive === false ? (
                          <Unlock className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                        ) : (
                          <Lock className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u._id, u.email)}
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف الحساب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 6. تبويب سجل الرقابة (Audit Logs) */}
        {activeTab === 'audit' && (
          <section className={`border rounded-3xl p-6 space-y-3 ${cardSurface}`}>
            <h3
              className={`font-['Alexandria',sans-serif] font-black text-base flex items-center gap-2 pb-2 border-b ${
                isLight
                  ? 'text-slate-900 border-slate-200'
                  : 'text-white border-slate-800'
              }`}
            >
              <Terminal className={`w-4 h-4 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
              <span>سجل العمليات السيادية الأخير (آخر 30 عملية)</span>
            </h3>
            {auditLogs.map((log) => (
              <div
                key={log._id}
                className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-200/80'
                    : 'bg-[#060913] border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded font-bold ${
                      isLight
                        ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                        : 'bg-slate-800 text-cyan-300'
                    }`}
                  >
                    {log.actorName}
                  </span>
                  <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    {log.action}:
                  </span>
                  <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
                    {log.target}
                  </span>
                </div>
                <span className="text-slate-500 font-mono">
                  {new Date(log.createdAt).toLocaleString('ar-DZ')}
                </span>
              </div>
            ))}
          </section>
        )}
      </main>

      {/* نافذة إضافة / تعديل نظام برمجي */}
      {showSystemModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSystem}
            className={`border rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <h3
              className={`font-['Alexandria',sans-serif] font-black text-lg ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {editingSystemId ? 'تعديل النظام البرمجي' : 'إطلاق نظام برمجي جديد'}
            </h3>
            <input
              type="text"
              required
              value={systemForm.title}
              onChange={(e) =>
                setSystemForm({ ...systemForm, title: e.target.value })
              }
              placeholder="اسم النظام البرمجي"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <input
              type="text"
              required
              value={systemForm.category}
              onChange={(e) =>
                setSystemForm({ ...systemForm, category: e.target.value })
              }
              placeholder="التصنيف"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <textarea
              rows={3}
              required
              value={systemForm.desc}
              onChange={(e) =>
                setSystemForm({ ...systemForm, desc: e.target.value })
              }
              placeholder="الوصف المعماري للنظام"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <input
              type="text"
              required
              value={systemForm.results}
              onChange={(e) =>
                setSystemForm({ ...systemForm, results: e.target.value })
              }
              placeholder="النتائج والأثر التجاري"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                isLight
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                  : 'bg-[#060913] border-slate-800 text-emerald-300'
              }`}
            />
            <input
              type="text"
              value={systemForm.tech}
              onChange={(e) =>
                setSystemForm({ ...systemForm, tech: e.target.value })
              }
              placeholder="التقنيات المستخدمة (مفصولة بفاصلة)"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSystemModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                }`}
              >
                إغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
              >
                حفظ النظام
              </button>
            </div>
          </form>
        </div>
      )}

      {/* نافذة إدارة حساب مستخدم وإصدار التراخيص */}
      {selectedUserModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  إدارة الحساب: {selectedUserModal.fullName}
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  {selectedUserModal.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserModal(null)}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                }`}
              >
                إغلاق
              </button>
            </div>

            <form onSubmit={handleSaveUserManage} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    نقاط الخبرة (EXP)
                  </label>
                  <input
                    type="number"
                    value={userManageForm.exp}
                    onChange={(e) =>
                      setUserManageForm({
                        ...userManageForm,
                        exp: e.target.value
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    اسم المؤسسة / الشركة
                  </label>
                  <input
                    type="text"
                    value={userManageForm.companyName}
                    onChange={(e) =>
                      setUserManageForm({
                        ...userManageForm,
                        companyName: e.target.value
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                  />
                </div>
              </div>
              <div>
                <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  تعيين كلمة مرور جديدة (اختياري)
                </label>
                <input
                  type="password"
                  value={userManageForm.newPassword}
                  onChange={(e) =>
                    setUserManageForm({
                      ...userManageForm,
                      newPassword: e.target.value
                    })
                  }
                  placeholder="اتركه فارغاً للإبقاء على كلمة المرور الحالية"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs cursor-pointer"
              >
                حفظ تعديلات الحساب
              </button>
            </form>

            {/* قسم التراخيص B2B */}
            <div
              className={`pt-4 border-t space-y-3 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <h4
                className={`text-xs font-black flex items-center gap-1.5 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-300'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>التراخيص البرمجية المفعّلة</span>
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={userManageForm.licenseSystemName}
                  onChange={(e) =>
                    setUserManageForm({
                      ...userManageForm,
                      licenseSystemName: e.target.value
                    })
                  }
                  placeholder="اسم النظام لإصدار مفتاح ترخيص له..."
                  className={`flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputSurface}`}
                />
                <button
                  type="button"
                  onClick={handleIssueLicense}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  إصدار مفتاح
                </button>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(selectedUserModal.licenses || []).map((lic) => (
                  <div
                    key={lic._id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                      isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-[#060913] border-slate-800'
                    }`}
                  >
                    <div>
                      <p className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {lic.systemName}
                      </p>
                      <p className={`font-mono text-[11px] ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                        {lic.licenseKey}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleRevokeLicense(
                          selectedUserModal._id,
                          lic._id
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        isLight
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      }`}
                    >
                      سحب
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}