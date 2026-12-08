import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Compass,
    Layers,
    Cpu,
    Users,
    Plus,
    Edit3,
    Trash2,
    ExternalLink,
    RefreshCw,
    Key,
    CheckCircle2,
    AlertCircle,
    Shield
} from 'lucide-react';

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
    accentClass = 'text-cyan-400 border-slate-800'
}) => {
    const [failed, setFailed] = useState(false);
    const resolved = resolveMediaUrl(src);

    useEffect(() => {
        setFailed(false);
    }, [resolved]);

    if (resolved && !failed) {
        return (
            <div className="w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border border-slate-700/80 bg-[#060913] shrink-0">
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
            className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl bg-[#060913] border flex items-center justify-center shrink-0 ${accentClass}`}
        >
            <FallbackIcon className="w-6 h-6 opacity-70" />
        </div>
    );
};

const isCrashCourseItem = (item) =>
    item?.contentType === 'crash_course' ||
    item?.studioType === 'business_saas' ||
    item?.studioType === 'roadmap_steps' ||
    Boolean(item?.courseBlueprint);

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('forge'); // 'forge' | 'decks' | 'articles' | 'systems' | 'users'
    const [toast, setToast] = useState({ type: '', text: '' });
    const [busyId, setBusyId] = useState('');

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalAdmins: 0,
        totalArticles: 0,
        totalDecks: 0,
        totalLicenses: 0
    });
    const [myArticles, setMyArticles] = useState([]);
    const [myDecks, setMyDecks] = useState([]);
    const [mySystems, setMySystems] = useState([]);
    const [users, setUsers] = useState([]);

    // نموذج النظام البرمجي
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

    // نموذج إصدار ترخيص لعميل
    const [licenseTargetUser, setLicenseTargetUser] = useState(null);
    const [licenseSystemName, setLicenseSystemName] = useState('');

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

    const loadDashboardData = async () => {
        const token = getToken();
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const meRes = await fetch(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const meData = await meRes.json();
            if (
                !meData.success ||
                !['admin', 'super-admin', 'superadmin'].includes(meData.user?.role)
            ) {
                navigate('/');
                return;
            }
            setCurrentUser(meData.user);

            const [statsRes, artRes, decksRes, sysRes, usersRes] = await Promise.all([
                fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
                fetch(`${API_URL}/content/articles/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/content/decks/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/content/systems/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const [statsData, artData, decksData, sysData, usersData] = await Promise.all([
                statsRes.json(),
                artRes.json(),
                decksRes.json(),
                sysRes.json(),
                usersRes.json()
            ]);

            if (statsData.success) setStats(statsData.stats || {});
            if (artData.success) setMyArticles(Array.isArray(artData.data) ? artData.data : []);
            if (decksData.success) setMyDecks(Array.isArray(decksData.data) ? decksData.data : []);
            if (sysData.success) setMySystems(Array.isArray(sysData.data) ? sysData.data : []);
            if (usersData.success) setUsers(Array.isArray(usersData.users) ? usersData.users : []);
        } catch (err) {
            showFeedback('error', 'تعذر تحميل بيانات لوحة التحكم.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const myForgeCourses = useMemo(
        () => myArticles.filter((a) => isCrashCourseItem(a)),
        [myArticles]
    );
    const myPulseArticles = useMemo(
        () => myArticles.filter((a) => !isCrashCourseItem(a)),
        [myArticles]
    );

    const handleDeleteArticle = async (id, title) => {
        if (!window.confirm(`حذف "${title}" نهائياً؟`)) return;
        setBusyId(id);
        try {
            const res = await fetch(`${API_URL}/content/articles/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم الحذف بنجاح.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر الحذف.');
        } finally {
            setBusyId('');
        }
    };

    const handleDeleteDeck = async (id, title) => {
        if (!window.confirm(`حذف الكورس التطبيقي "${title}" نهائياً؟`)) return;
        setBusyId(id);
        try {
            const res = await fetch(`${API_URL}/content/decks/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم حذف الكورس التطبيقي بنجاح.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر حذف الكورس.');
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
            showFeedback('success', 'تم تحديث وتعميق شروحات الكورس بالذكاء الاصطناعي.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل الإثراء بالذكاء الاصطناعي.');
        } finally {
            setBusyId('');
        }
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
                editingSystemId ? 'تم تحديث النظام البرمجي.' : 'تم نشر النظام البرمجي.'
            );
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل حفظ النظام.');
        }
    };

    const handleDeleteSystem = async (id, title) => {
        if (!window.confirm(`حذف النظام "${title}"؟`)) return;
        try {
            const res = await fetch(`${API_URL}/content/systems/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم حذف النظام.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل الحذف.');
        }
    };

    const handleIssueClientLicense = async (e) => {
        e.preventDefault();
        if (!licenseTargetUser || !licenseSystemName.trim()) return;
        try {
            const res = await fetch(
                `${API_URL}/admin/users/${licenseTargetUser._id}/licenses`,
                {
                    method: 'POST',
                    headers: getHeaders(),
                    body: JSON.stringify({ systemName: licenseSystemName.trim() })
                }
            );
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', `تم إصدار ترخيص العميل: ${data.licenseKey}`);
            setLicenseTargetUser(null);
            setLicenseSystemName('');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر إصدار الترخيص.');
        }
    };

    if (loading) {
        return (
            <div
                dir="rtl"
                className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center"
            >
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
        );
    }

    const isSuperAdmin =
        currentUser?.role === 'super-admin' || currentUser?.role === 'superadmin';

    return (
        <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100 pb-24">
            {/* الرأس */}
            <header className="bg-[#080D1B] border-b border-slate-800/90 pt-28 pb-6 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                                <LayoutDashboard className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-black">
                                        ENGINEER & ADMIN WORKSPACE
                                    </span>
                                    {isSuperAdmin && (
                                        <Link
                                            to="/super-admin"
                                            className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1"
                                        >
                                            <Shield className="w-3 h-3" />
                                            <span>القيادة السيادية</span>
                                        </Link>
                                    )}
                                </div>
                                <h1 className="text-2xl font-black text-white mt-1">
                                    لوحة إدارة الإنتاج الهندسي — {currentUser?.fullName}
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                to="/studio?type=crash_course"
                                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Compass className="w-4 h-4" />
                                <span>+ كراش كورس Forge</span>
                            </Link>
                            <Link
                                to="/studio?type=deck"
                                className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Layers className="w-4 h-4" />
                                <span>+ كورس تطبيقي Deck</span>
                            </Link>
                            <Link
                                to="/studio?type=article"
                                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ مقال Pulse</span>
                            </Link>
                        </div>
                    </div>

                    {/* الإحصائيات */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-emerald-500/20">
                            <span className="text-xs text-emerald-400 font-bold">
                                كراش كورساتي (Forge)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myForgeCourses.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-purple-500/20">
                            <span className="text-xs text-purple-400 font-bold">
                                كورساتي التطبيقية (Decks)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myDecks.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-cyan-500/20">
                            <span className="text-xs text-cyan-400 font-bold">
                                مقالاتي (Pulse)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myPulseArticles.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <span className="text-xs text-blue-400 font-bold">أنظمتي</span>
                            <p className="text-2xl font-black text-white mt-1">
                                {mySystems.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <span className="text-xs text-amber-400 font-bold">
                                إجمالي التراخيص B2B
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {stats.totalLicenses || 0}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
                {toast.text && (
                    <div
                        className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm ${
                            toast.type === 'error'
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        {toast.type === 'error' ? (
                            <AlertCircle className="w-5 h-5 text-rose-400" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        )}
                        <span>{toast.text}</span>
                    </div>
                )}

                {/* التبويبات */}
                <div className="flex flex-wrap items-center gap-2 bg-[#0B1120] p-3 rounded-2xl border border-slate-800">
                    <button
                        onClick={() => setActiveTab('forge')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'forge'
                                ? 'bg-emerald-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Compass className="w-4 h-4" />
                        <span>كراش كورسات Forge ({myForgeCourses.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('decks')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'decks'
                                ? 'bg-purple-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Layers className="w-4 h-4" />
                        <span>الكورسات التطبيقية Decks ({myDecks.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('articles')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'articles'
                                ? 'bg-cyan-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>مقالات Pulse ({myPulseArticles.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('systems')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'systems'
                                ? 'bg-blue-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Cpu className="w-4 h-4" />
                        <span>أنظمتي البرمجية ({mySystems.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'users'
                                ? 'bg-amber-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Users className="w-4 h-4" />
                        <span>العملاء والتراخيص ({users.length})</span>
                    </button>
                </div>

                {/* 1. كراش كورسات Forge */}
                {activeTab === 'forge' && (
                    <section className="space-y-4">
                        {myForgeCourses.length === 0 ? (
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <p className="text-slate-400 text-sm font-bold">
                                    لم تقم بنشر أي كراش كورس في Forge بعد.
                                </p>
                                <Link
                                    to="/studio?type=crash_course"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>ابدأ بناء كراش كورس</span>
                                </Link>
                            </div>
                        ) : (
                            myForgeCourses.map((course) => (
                                <div
                                    key={course._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={course.coverImage}
                                            alt={course.articleTitle}
                                            fallbackIcon={Compass}
                                            accentClass="text-emerald-400 border-emerald-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                                                {course.studioType === 'roadmap_steps'
                                                    ? 'خارطة تنفيذ'
                                                    : 'نظام SaaS'}
                                            </span>
                                            <h3 className="text-lg font-black text-white">
                                                {course.articleTitle}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {course.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/forge/${course._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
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
                                            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black flex items-center gap-1.5"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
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
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 2. الكورسات التطبيقية Decks */}
                {activeTab === 'decks' && (
                    <section className="space-y-4">
                        {myDecks.length === 0 ? (
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <p className="text-slate-400 text-sm font-bold">
                                    لم تقم بنشر أي كورس تطبيقي (Deck) بعد.
                                </p>
                                <Link
                                    to="/studio?type=deck"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500 text-slate-950 font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إنشاء كورس تطبيقي</span>
                                </Link>
                            </div>
                        ) : (
                            myDecks.map((deck) => (
                                <div
                                    key={deck._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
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
                                            accentClass="text-purple-400 border-purple-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[11px] font-bold">
                                                    {deck.modulesCount ||
                                                        deck.course?.modules?.length ||
                                                        deck.slides?.length ||
                                                        0}{' '}
                                                    وحدات
                                                </span>
                                                {deck.triggerKeyword && (
                                                    <span
                                                        dir="ltr"
                                                        className="text-xs font-mono text-cyan-400"
                                                    >
                                                        #{deck.triggerKeyword}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-black text-white">
                                                {deck.articleTitle || deck.title}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {deck.articleExcerpt || deck.excerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <Link
                                            to={`/decks/${deck._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>معاينة</span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/studio?edit=${deck._id}&type=deck`, {
                                                    state: { editItem: deck }
                                                })
                                            }
                                            className="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-black flex items-center gap-1.5"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === deck._id}
                                            onClick={() => handleEnrichDeck(deck._id)}
                                            className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1"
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
                                            onClick={() =>
                                                handleDeleteDeck(
                                                    deck._id,
                                                    deck.articleTitle || deck.title
                                                )
                                            }
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 3. مقالات Pulse */}
                {activeTab === 'articles' && (
                    <section className="space-y-4">
                        {myPulseArticles.length === 0 ? (
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center">
                                <p className="text-slate-400 text-sm font-bold">
                                    لا توجد مقالات منشورة في حسابك بعد.
                                </p>
                            </div>
                        ) : (
                            myPulseArticles.map((art) => (
                                <div
                                    key={art._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={art.coverImage}
                                            alt={art.articleTitle}
                                            fallbackIcon={BookOpen}
                                            accentClass="text-cyan-400 border-cyan-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span className="text-xs font-bold text-cyan-400">
                                                {art.category}
                                            </span>
                                            <h3 className="text-lg font-black text-white">
                                                {art.articleTitle}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {art.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/article/${art._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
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
                                            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-black flex items-center gap-1.5"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === art._id}
                                            onClick={() =>
                                                handleDeleteArticle(art._id, art.articleTitle)
                                            }
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 4. الأنظمة البرمجية */}
                {activeTab === 'systems' && (
                    <section className="space-y-4">
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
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
                                }}
                                className="px-4 py-2 rounded-xl bg-blue-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ إضافة نظام برمجي</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {mySystems.map((sys) => (
                                <div
                                    key={sys._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 space-y-2"
                                >
                                    <div className="flex items-start justify-between">
                                        <h3 className="font-black text-white text-base">
                                            {sys.title}
                                        </h3>
                                        <div className="flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingSystemId(sys._id);
                                                    setSystemForm({
                                                        title: sys.title,
                                                        category: sys.category,
                                                        desc: sys.desc,
                                                        results: sys.results,
                                                        tech: Array.isArray(sys.tech)
                                                            ? sys.tech.join(', ')
                                                            : sys.tech || '',
                                                        iconType: sys.iconType || 'erp'
                                                    });
                                                    setShowSystemModal(true);
                                                }}
                                                className="p-1.5 rounded-lg bg-slate-800 text-cyan-300"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteSystem(sys._id, sys.title)
                                                }
                                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400">{sys.desc}</p>
                                    <p className="text-xs text-emerald-400 font-bold">
                                        {sys.results}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* 5. العملاء والتراخيص */}
                {activeTab === 'users' && (
                    <section className="space-y-3">
                        {users.map((u) => (
                            <div
                                key={u._id}
                                className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-wrap items-center justify-between gap-4"
                            >
                                <div>
                                    <h4 className="font-black text-white text-sm">{u.fullName}</h4>
                                    <p className="text-xs text-slate-400">
                                        {u.email} • التراخيص: {u.licenses?.length || 0}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLicenseTargetUser(u);
                                        setLicenseSystemName('');
                                    }}
                                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black flex items-center gap-1.5"
                                >
                                    <Key className="w-3.5 h-3.5" />
                                    <span>إصدار ترخيص B2B</span>
                                </button>
                            </div>
                        ))}
                    </section>
                )}
            </main>

            {/* نافذة النظام البرمجي */}
            {showSystemModal && (
                <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSaveSystem}
                        className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-4"
                    >
                        <h3 className="font-black text-white text-base">
                            {editingSystemId ? 'تعديل النظام البرمجي' : 'إطلاق نظام برمجي'}
                        </h3>
                        <input
                            type="text"
                            required
                            value={systemForm.title}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, title: e.target.value })
                            }
                            placeholder="اسم النظام"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.category}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, category: e.target.value })
                            }
                            placeholder="التصنيف"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <textarea
                            rows={3}
                            required
                            value={systemForm.desc}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, desc: e.target.value })
                            }
                            placeholder="الوصف"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.results}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, results: e.target.value })
                            }
                            placeholder="النتائج المحققة"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-emerald-300"
                        />
                        <input
                            type="text"
                            value={systemForm.tech}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, tech: e.target.value })
                            }
                            placeholder="التقنيات"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-slate-300"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowSystemModal(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-blue-500 text-slate-950 text-xs font-black"
                            >
                                حفظ
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* نافذة إصدار ترخيص */}
            {licenseTargetUser && (
                <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleIssueClientLicense}
                        className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-4"
                    >
                        <h3 className="font-black text-white text-base">
                            إصدار ترخيص لـ {licenseTargetUser.fullName}
                        </h3>
                        <input
                            type="text"
                            required
                            value={licenseSystemName}
                            onChange={(e) => setLicenseSystemName(e.target.value)}
                            placeholder="اسم النظام البرمجي المرخص..."
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setLicenseTargetUser(null)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black"
                            >
                                توليد المفتاح
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}