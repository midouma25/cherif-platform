import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Crown, Users, FileText, Terminal, LogOut, Hexagon,
  Trash2, PlusCircle, ExternalLink, Loader2, Ban, CheckCircle,
  PenTool, LayoutDashboard, Star, Edit3, ShieldCheck, Sliders, X, Save, UserCheck,
  Eye, EyeOff, ArrowUp, ArrowDown
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import SectionContentEditor from '../components/SectionContentEditor';
import RichArticleRenderer from '../components/RichArticleRenderer';

const SuperAdminDashboard = () => {
  const { user, logout, authAxios } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState({
    totalUsers: 0,
    adminsCount: 0,
    totalArticles: 0,
    totalSystems: 0,
    totalLicenses: 0
  });
  const [usersList, setUsersList] = useState([]);
  const [articlesList, setArticlesList] = useState([]);
  const [systemsList, setSystemsList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSystem, setSelectedSystem] = useState('XERIV ERP & POS System');

  // نافذة الإنشاء / التعديل الشامل لأي مقال
  const [articleModal, setArticleModal] = useState(null);
  const [modalPreviewMode, setModalPreviewMode] = useState(false);

  // نافذة إدارة مستخدم
  const [managingUser, setManagingUser] = useState(null);
  const [userManageForm, setUserManageForm] = useState({
    exp: 100,
    companyName: '',
    newPassword: ''
  });

  const fetchAllPlatformData = async () => {
    setLoading(true);
    try {
      const res = await authAxios.get('/superadmin/overview');
      if (res.data.success) {
        setStats(res.data.stats);
        setUsersList(res.data.users);
        setArticlesList(res.data.articles);
        setSystemsList(res.data.systems);
        setAuditLogs(res.data.auditLogs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPlatformData();
  }, []);

  const openCreateSovereignArticle = () => {
    setModalPreviewMode(false);
    setArticleModal({
      _id: null,
      articleTitle: '',
      articleExcerpt: '',
      category: 'هندسة النظم التقنية',
      tags: 'XERIV, Architecture, AI',
      status: 'published',
      authorId: user?._id || user?.id || 'autofactory',
      sections: [{ heading: '', body: '', codeSnippet: '', callout: '' }]
    });
  };

  const openEditSovereignArticle = (art) => {
    setModalPreviewMode(false);
    setArticleModal({
      ...art,
      category: art.category || 'هندسة النظم التقنية',
      status: art.status || 'published',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : (art.tags || ''),
      authorId: art.author?._id || art.author || 'autofactory',
      sections:
        art.sections && art.sections.length > 0
          ? art.sections
          : [{ heading: '', body: '', codeSnippet: '', callout: '' }]
    });
  };

  const updateModalSection = (index, field, value) => {
    setArticleModal((prev) => {
      if (!prev) return prev;
      const updated = [...prev.sections];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sections: updated };
    });
  };

  const moveModalSection = (index, direction) => {
    setArticleModal((prev) => {
      if (!prev) return prev;
      const target = index + direction;
      if (target < 0 || target >= prev.sections.length) return prev;
      const updated = [...prev.sections];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return { ...prev, sections: updated };
    });
  };

  const handleSaveGlobalArticle = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        articleTitle: articleModal.articleTitle,
        articleExcerpt: articleModal.articleExcerpt,
        category: articleModal.category,
        tags: articleModal.tags,
        status: articleModal.status,
        sections: articleModal.sections,
        authorId: articleModal.authorId || 'autofactory'
      };

      if (articleModal._id) {
        const res = await authAxios.put(`/articles/${articleModal._id}`, payload);
        if (res.data?.article) {
          setArticlesList((prev) =>
            prev.map((item) => (item._id === articleModal._id ? res.data.article : item))
          );
        }
        alert('✅ تم تحديث المقال وإسناده بنجاح!');
      } else {
        await authAxios.post('/articles', payload);
        alert('🚀 تم نشر المقال السيادي وإسناده بنجاح!');
      }
      setArticleModal(null);
      setModalPreviewMode(false);
      await fetchAllPlatformData();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل حفظ المقال');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await authAxios.patch(`/superadmin/users/${userId}/role`, { role: newRole });
      fetchAllPlatformData();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل تغيير الرتبة');
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await authAxios.patch(`/superadmin/users/${userId}/status`);
      fetchAllPlatformData();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل تغيير حالة الحساب');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`تحذير سيادي: حذف حساب "${name}" نهائياً؟`)) return;
    try {
      await authAxios.delete(`/superadmin/users/${userId}`);
      fetchAllPlatformData();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل حذف الحساب');
    }
  };

  const handleGrantLicense = async (userId) => {
    try {
      const res = await authAxios.post(`/superadmin/users/${userId}/licenses`, {
        systemName: selectedSystem
      });
      if (res.data.success) {
        alert(`✅ تم إصدار الترخيص: ${res.data.licenseKey}`);
        fetchAllPlatformData();
      }
    } catch {
      alert('فشل إصدار الترخيص');
    }
  };

  const handleRevokeLicense = async (userId, licenseId) => {
    if (!window.confirm('هل تريد سحب هذا الترخيص وإلغاءه من العميل؟')) return;
    try {
      await authAxios.delete(`/superadmin/users/${userId}/licenses/${licenseId}`);
      setManagingUser(null);
      fetchAllPlatformData();
    } catch {
      alert('فشل سحب الترخيص');
    }
  };

  const openUserManager = (targetUser) => {
    setManagingUser(targetUser);
    setUserManageForm({
      exp: targetUser.exp || 100,
      companyName: targetUser.companyName || '',
      newPassword: ''
    });
  };

  const handleSaveUserManage = async (e) => {
    e.preventDefault();
    try {
      await authAxios.patch(`/superadmin/users/${managingUser._id}/manage`, userManageForm);
      alert('✅ تم تحديث بيانات الحساب بنجاح');
      setManagingUser(null);
      fetchAllPlatformData();
    } catch {
      alert('فشل تحديث بيانات الحساب');
    }
  };

  const handleFeatureArticle = async (articleId) => {
    try {
      await authAxios.patch(`/superadmin/articles/${articleId}/feature`);
      fetchAllPlatformData();
    } catch {
      alert('فشل تحديث التثبيت');
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('حذف هذا المقال نهائياً من المنصة؟')) return;
    try {
      await authAxios.delete(`/articles/${id}`);
      fetchAllPlatformData();
    } catch {
      alert('فشل حذف المقال');
    }
  };

  const handleDeleteSystem = async (id) => {
    if (!window.confirm('حذف هذا البرنامج نهائياً من المنصة؟')) return;
    try {
      await authAxios.delete(`/systems/${id}`);
      fetchAllPlatformData();
    } catch {
      alert('فشل حذف البرنامج');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleLabel = (role) => {
    if (role === 'superadmin') return 'Super Admin';
    if (role === 'admin') return 'Admin';
    return 'Client';
  };

  return (
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      <aside className="w-72 bg-[#080b12] border-l border-amber-500/20 flex flex-col shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <Hexagon size={24} className="text-amber-400" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>
          <span className="text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded uppercase">
            Super Admin
          </span>
        </div>

        <div className="p-6 border-b border-slate-800/60 bg-amber-950/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black">
              <Crown size={22} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-[11px] text-amber-400 font-mono truncate">Sovereign Authority</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'users'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Users size={18} /> الحسابات والتراخيص ({usersList.length})
          </button>

          <button
            onClick={() => setActiveTab('articles')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'articles'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <FileText size={18} /> كل المقالات والإسناد ({articlesList.length})
          </button>

          <button
            onClick={() => setActiveTab('systems')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'systems'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Terminal size={18} /> كل برامج Systems ({systemsList.length})
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'audit'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <ShieldCheck size={18} /> سجل المراقبة الأمني ({auditLogs.length})
          </button>

          <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2">
            <Link
              to="/studio"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-indigo-400 hover:bg-indigo-500/10"
            >
              <PenTool size={16} /> الدخول لاستوديو النشر
            </Link>
            <Link
              to="/dashboard"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-cyan-400 hover:bg-cyan-500/10"
            >
              <LayoutDashboard size={16} /> معاينة واجهة العميل
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut size={18} /> تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="heading-xeriv text-3xl font-black text-white">
                غرفة القيادة السيادية (Super Admin)
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                تحكم مطلق في الحسابات، الرتب، التراخيص، وإسناد المقالات لأي مستخدم.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 p-2 rounded-xl">
              <span className="text-xs font-bold text-slate-400 px-2">النظام للمنح:</span>
              <select
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value)}
                className="bg-[#030712] border border-slate-700 text-xs text-amber-400 font-bold rounded-lg px-3 py-2 outline-none"
              >
                <option value="XERIV ERP & POS System">XERIV ERP & POS System</option>
                <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot</option>
                <option value="Vision & DSP Engines">Vision & DSP Engines</option>
                {systemsList.map((s) => (
                  <option key={s._id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">إجمالي الحسابات</p>
              <p className="text-3xl font-black text-white font-mono mt-2">{stats.totalUsers}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">طاقم الإدارة</p>
              <p className="text-3xl font-black text-amber-400 font-mono mt-2">{stats.adminsCount}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">التراخيص النشطة</p>
              <p className="text-3xl font-black text-cyan-400 font-mono mt-2">{stats.totalLicenses}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">مقالات Pulse</p>
              <p className="text-3xl font-black text-indigo-400 font-mono mt-2">{stats.totalArticles}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">برامج Systems</p>
              <p className="text-3xl font-black text-emerald-400 font-mono mt-2">{stats.totalSystems}</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 text-amber-400">
              <Loader2 size={40} className="animate-spin" />
            </div>
          ) : activeTab === 'users' ? (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
                    <tr>
                      <th className="py-4 px-5">المستخدم</th>
                      <th className="py-4 px-5">الرتبة</th>
                      <th className="py-4 px-5">EXP</th>
                      <th className="py-4 px-5">الحالة</th>
                      <th className="py-4 px-5">التراخيص</th>
                      <th className="py-4 px-5">التحكم السيادي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {usersList.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-900/40">
                        <td className="py-4 px-5">
                          <p className="font-bold text-white">{u.fullName}</p>
                          <p className="font-mono text-xs text-slate-400">{u.email}</p>
                        </td>
                        <td className="py-4 px-5">
                          <select
                            disabled={u._id === user?._id || u._id === user?.id}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="bg-slate-900 border border-slate-700 text-xs font-bold rounded-lg px-2.5 py-1.5 text-amber-300 outline-none"
                          >
                            <option value="client">client</option>
                            <option value="admin">admin</option>
                            <option value="superadmin">superadmin</option>
                          </select>
                        </td>
                        <td className="py-4 px-5 font-mono text-xs text-amber-400">{u.exp || 100}</td>
                        <td className="py-4 px-5">
                          {u.isActive !== false ? (
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle size={13} /> نشط
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                              <Ban size={13} /> مجمد
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5 font-mono text-xs">{u.licenses?.length || 0}</td>
                        <td className="py-4 px-5 flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleGrantLicense(u._id)}
                            className="bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <PlusCircle size={13} /> ترخيص
                          </button>
                          <button
                            onClick={() => openUserManager(u)}
                            className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <Sliders size={13} /> إدارة
                          </button>
                          {u._id !== user?._id && u._id !== user?.id && (
                            <>
                              <button
                                onClick={() => handleToggleStatus(u._id)}
                                className="bg-slate-800 hover:bg-amber-600 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"
                              >
                                {u.isActive !== false ? 'تجميد' : 'تفعيل'}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u._id, u.fullName)}
                                className="p-1.5 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'articles' ? (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <h2 className="heading-xeriv text-lg font-black text-white">
                  إدارة مقالات Pulse وإسناد الحسابات
                </h2>
                <button
                  onClick={openCreateSovereignArticle}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 w-fit shadow-lg"
                >
                  <PlusCircle size={16} /> إنشاء مقال سيادي جديد
                </button>
              </div>

              {articlesList.map((art) => (
                <div
                  key={art._id}
                  className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {art.isFeatured && (
                        <span className="text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded">
                          ★ مثبت في الصدارة
                        </span>
                      )}
                      <h3 className="font-bold text-white text-sm">{art.articleTitle}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-2 flex-wrap">
                      <span>المؤلف المُسند إليه:</span>
                      <span className="text-cyan-300 font-bold bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                        {art.authorName || 'XERIV AutoFactory'}
                      </span>
                      <span>• {art.sections?.length || 0} فصول</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleFeatureArticle(art._id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border ${
                        art.isFeatured
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-amber-500/50'
                      }`}
                    >
                      <Star size={13} /> {art.isFeatured ? 'مثبت' : 'تثبيت'}
                    </button>
                    <button
                      onClick={() => openEditSovereignArticle(art)}
                      className="px-3 py-1.5 bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Edit3 size={13} /> تعديل وإسناد
                    </button>
                    <Link
                      to={`/article/${art._id}`}
                      className="p-2 bg-slate-800 hover:bg-cyan-600 rounded-lg text-slate-300 hover:text-white"
                    >
                      <ExternalLink size={14} />
                    </Link>
                    <button
                      onClick={() => handleDeleteArticle(art._id)}
                      className="p-2 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'systems' ? (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-3">
              {systemsList.length === 0 ? (
                <p className="text-sm text-slate-500">لا توجد برامج مضافة ديناميكياً بعد.</p>
              ) : (
                systemsList.map((sys) => (
                  <div
                    key={sys._id}
                    className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-bold text-white text-sm">{sys.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        المطور: <span className="text-cyan-400 font-mono">{sys.authorName}</span> •{' '}
                        {sys.category}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteSystem(sys._id)}
                      className="p-2 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-3">
              <h2 className="heading-xeriv text-lg font-black text-white mb-4">
                سجل العمليات الحية (Security Audit Log)
              </h2>
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono uppercase">
                      {log.actorRole}
                    </span>
                    <span className="font-bold text-white">{log.actorName}</span>
                    <span className="text-slate-400">
                      قام بـ: <strong className="text-cyan-300">{log.action}</strong>
                    </span>
                    <span className="text-slate-300 font-mono">({log.target})</span>
                  </div>
                  <span className="text-slate-500 font-mono">
                    {new Date(log.createdAt).toLocaleString('ar-EG')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* نافذة الإنشاء / التعديل السيادي للمقال + المحرر المرئي + المعاينة الحية */}
      {articleModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[200] flex items-center justify-center p-4 sm:p-6">
          <form
            onSubmit={handleSaveGlobalArticle}
            className="bg-[#0b1120] border border-slate-700 rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 custom-scrollbar"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 sticky top-0 bg-[#0b1120] z-20">
              <h3 className="heading-xeriv text-xl font-black text-white">
                {articleModal._id ? 'تعديل سيادي للمقال' : 'إنشاء مقال سيادي جديد'}
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalPreviewMode(!modalPreviewMode)}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {modalPreviewMode ? (
                    <>
                      <EyeOff size={15} /> العودة للمحرر
                    </>
                  ) : (
                    <>
                      <Eye size={15} /> معاينة حية
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setArticleModal(null);
                    setModalPreviewMode(false);
                  }}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {modalPreviewMode ? (
              <div className="bg-[#070d19] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3 text-xs font-bold text-indigo-400">
                  <span>{articleModal.category}</span>
                  <span>•</span>
                  <span className="uppercase">
                    {articleModal.status === 'draft' ? 'مسودة' : 'منشور'}
                  </span>
                </div>
                <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white">
                  {articleModal.articleTitle || 'عنوان المقال سيظهر هنا...'}
                </h2>
                <p className="text-slate-400 text-sm sm:text-base border-b border-slate-800 pb-5">
                  {articleModal.articleExcerpt || 'مقتطف المقال...'}
                </p>
                <div className="space-y-8">
                  {(articleModal.sections || []).map((sec, idx) => (
                    <div key={idx} className="space-y-4">
                      <h4 className="heading-xeriv text-lg sm:text-xl font-black text-cyan-400">
                        {sec.heading || `الفصل ${idx + 1}`}
                      </h4>
                      <RichArticleRenderer section={sec} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* شريط إسناد المقال إلى حساب */}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-2">
                  <label className="text-xs font-black text-amber-300 flex items-center gap-2">
                    <UserCheck size={16} /> إسناد المقال إلى حساب (صاحب المقال المعروض في المنصة):
                  </label>
                  <select
                    value={articleModal.authorId || 'autofactory'}
                    onChange={(e) =>
                      setArticleModal({ ...articleModal, authorId: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-amber-500/40 rounded-xl p-3 text-xs font-bold text-white outline-none focus:border-amber-400"
                  >
                    <option value="autofactory">🤖 XERIV AutoFactory (النظام الآلي)</option>
                    {usersList.map((u) => {
                      const displayName = u.fullName || u.name || u.username || u.email;
                      return (
                        <option key={u._id} value={u._id}>
                          {u._id === (user?._id || user?.id) ? '👑 ' : ''}
                          {displayName} ({u.email}) — [{getRoleLabel(u.role)}]
                        </option>
                      );
                    })}
                  </select>
                </div>

                <input
                  type="text"
                  required
                  placeholder="عنوان المقال الرئيسي"
                  value={articleModal.articleTitle}
                  onChange={(e) =>
                    setArticleModal({ ...articleModal, articleTitle: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white font-bold outline-none focus:border-amber-400"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="مقتطف المقال..."
                  value={articleModal.articleExcerpt}
                  onChange={(e) =>
                    setArticleModal({ ...articleModal, articleExcerpt: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white outline-none focus:border-amber-400"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select
                    value={articleModal.category || 'هندسة النظم التقنية'}
                    onChange={(e) =>
                      setArticleModal({ ...articleModal, category: e.target.value })
                    }
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-bold text-cyan-400 outline-none"
                  >
                    <option value="هندسة النظم التقنية">هندسة النظم التقنية</option>
                    <option value="الذكاء الاصطناعي والأتمتة">الذكاء الاصطناعي والأتمتة</option>
                    <option value="الأمن السيبراني والبنية التحتية">
                      الأمن السيبراني والبنية التحتية
                    </option>
                    <option value="تطوير المنتجات الرقمية">تطوير المنتجات الرقمية</option>
                  </select>
                  <input
                    type="text"
                    placeholder="الوسوم (XERIV, Architecture, AI)"
                    value={articleModal.tags || ''}
                    onChange={(e) => setArticleModal({ ...articleModal, tags: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-400"
                  />
                  <select
                    value={articleModal.status || 'published'}
                    onChange={(e) => setArticleModal({ ...articleModal, status: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-bold text-amber-300 outline-none"
                  >
                    <option value="published">نشر مباشر (Published)</option>
                    <option value="draft">حفظ كمسودة (Draft)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-slate-400">
                    فصول المقال ({articleModal.sections.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setArticleModal((prev) => ({
                        ...prev,
                        sections: [
                          ...prev.sections,
                          { heading: '', body: '', codeSnippet: '', callout: '' }
                        ]
                      }))
                    }
                    className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <PlusCircle size={14} /> إضافة فصل
                  </button>
                </div>

                {(articleModal.sections || []).map((sec, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/70 p-4 rounded-2xl space-y-3 border border-slate-800"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                      <span className="text-[11px] font-mono text-indigo-400 font-bold">
                        Section #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveModalSection(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveModalSection(idx, 1)}
                          disabled={idx === articleModal.sections.length - 1}
                          className="p-1 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown size={13} />
                        </button>
                        {articleModal.sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setArticleModal((prev) => ({
                                ...prev,
                                sections: prev.sections.filter((_, i) => i !== idx)
                              }))
                            }
                            className="text-rose-400 hover:text-rose-300 text-xs px-2 py-0.5 rounded bg-rose-500/10"
                          >
                            حذف الفصل
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      placeholder={`عنوان الفصل ${idx + 1}`}
                      value={sec.heading}
                      onChange={(e) => updateModalSection(idx, 'heading', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs sm:text-sm text-cyan-400 font-bold outline-none focus:border-cyan-500"
                    />

                    {/* المحرر الهجين للجداول والنصوص والأكواد والملاحظات */}
                    <SectionContentEditor
                      section={sec}
                      index={idx}
                      onChange={updateModalSection}
                    />
                  </div>
                ))}
              </>
            )}

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Save size={18} />{' '}
              {articleModal._id ? 'حفظ التعديلات والإسناد' : 'نشر المقال السيادي'}
            </button>
          </form>
        </div>
      )}

      {/* نافذة إدارة حساب المستخدم */}
      {managingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-6">
          <div className="bg-[#0b1120] border border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="heading-xeriv text-lg font-black text-white">
                إدارة حساب: {managingUser.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setManagingUser(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUserManage} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  رصيد الخبرة (EXP)
                </label>
                <input
                  type="number"
                  value={userManageForm.exp}
                  onChange={(e) =>
                    setUserManageForm({ ...userManageForm, exp: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-amber-400 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  إعادة تعيين كلمة المرور (اتركه فارغاً للإبقاء)
                </label>
                <input
                  type="text"
                  placeholder="كلمة مرور جديدة (6 أحرف على الأقل)"
                  value={userManageForm.newPassword}
                  onChange={(e) =>
                    setUserManageForm({ ...userManageForm, newPassword: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-xl"
              >
                حفظ إعدادات الحساب
              </button>
            </form>

            {managingUser.licenses && managingUser.licenses.length > 0 && (
              <div className="border-t border-slate-800 pt-4 space-y-2">
                <p className="text-xs font-bold text-slate-400">
                  التراخيص الممنوحة (اضغط لسحب الترخيص):
                </p>
                {managingUser.licenses.map((lic) => (
                  <div
                    key={lic._id}
                    className="bg-slate-900 p-3 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{lic.systemName}</p>
                      <p className="font-mono text-cyan-400">{lic.licenseKey}</p>
                    </div>
                    <button
                      onClick={() => handleRevokeLicense(managingUser._id, lic._id)}
                      className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-600 text-rose-300 hover:text-white rounded-lg font-bold"
                    >
                      سحب
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;