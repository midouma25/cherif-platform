import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert, Users, FileText, KeyRound, BarChart3,
  LogOut, Hexagon, Trash2, UserCheck, PlusCircle, ExternalLink, Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminDashboard = () => {
  const { user, logout, authAxios } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState({ totalUsers: 0, totalAdmins: 0, totalArticles: 0, totalLicenses: 0 });
  const [usersList, setUsersList] = useState([]);
  const [articlesList, setArticlesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSystem, setSelectedSystem] = useState('XERIV ERP & POS System');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, articlesRes] = await Promise.all([
        authAxios.get('/admin/stats'),
        authAxios.get('/admin/users'),
        authAxios.get('/articles/latest')
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsersList(usersRes.data.users);
      if (articlesRes.data.success) setArticlesList(articlesRes.data.data);
    } catch (err) {
      console.error('Admin Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleToggle = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'client' : 'admin';
    if (!window.confirm(`هل تريد تغيير صلاحية ${targetUser.fullName} إلى ${newRole}؟`)) return;
    try {
      await authAxios.patch(`/admin/users/${targetUser._id}/role`, { role: newRole });
      fetchAdminData();
    } catch (err) {
      alert('فشل تحديث الصلاحية');
    }
  };

  const handleGrantLicense = async (userId) => {
    try {
      const res = await authAxios.post(`/admin/users/${userId}/licenses`, { systemName: selectedSystem });
      if (res.data.success) {
        alert(`✅ تم إصدار الترخيص بنجاح: ${res.data.licenseKey}`);
        fetchAdminData();
      }
    } catch (err) {
      alert('فشل إصدار الترخيص');
    }
  };

  const handleDeleteArticle = async (articleId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المقال نهائياً من XERIV Pulse؟')) return;
    try {
      await authAxios.delete(`/admin/articles/${articleId}`);
      fetchAdminData();
    } catch (err) {
      alert('فشل حذف المقال');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      {/* الشريط الجانبي للأدمن */}
      <aside className="w-72 bg-[#090d16] border-l border-rose-500/20 flex flex-col shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <Hexagon size={24} className="text-rose-500" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>
          <span className="text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/40 px-2.5 py-1 rounded uppercase">
            Root Admin
          </span>
        </div>

        <div className="p-6 border-b border-slate-800/60 bg-rose-950/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-600 flex items-center justify-center text-white font-black">
              <ShieldAlert size={22} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-[11px] text-rose-400 font-mono truncate">Sovereign Control</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'users' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Users size={18} /> إدارة المستخدمين والتراخيص
          </button>

          <button
            onClick={() => setActiveTab('articles')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'articles' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <FileText size={18} /> إدارة مقالات Pulse ({articlesList.length})
          </button>

          <Link
            to="/dashboard"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-cyan-400 hover:bg-cyan-500/10 transition-all"
          >
            <BarChart3 size={18} /> معاينة واجهة العميل
          </Link>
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

      {/* المحتوى الرئيسي للأدمن */}
      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="heading-xeriv text-3xl font-black text-white">غرفة القيادة المركزية (Admin)</h1>
              <p className="text-sm text-slate-400 mt-1">تحكم كامل في الحسابات، تراخيص الأنظمة، ومخرجات AutoFactory.</p>
            </div>

            <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 p-2 rounded-xl">
              <span className="text-xs font-bold text-slate-400 px-2">النظام الافتراضي للمنح:</span>
              <select
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value)}
                className="bg-[#030712] border border-slate-700 text-xs text-cyan-400 font-bold rounded-lg px-3 py-2 outline-none"
              >
                <option value="XERIV ERP & POS System">XERIV ERP & POS System</option>
                <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot</option>
                <option value="Vision & DSP Engines">Vision & DSP Engines</option>
              </select>
            </div>
          </div>

          {/* بطاقات KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">إجمالي الحسابات</p>
              <p className="text-3xl font-black text-white font-mono mt-2">{stats.totalUsers}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">المشرفون (Admins)</p>
              <p className="text-3xl font-black text-rose-400 font-mono mt-2">{stats.totalAdmins}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">التراخيص المُصدرة</p>
              <p className="text-3xl font-black text-cyan-400 font-mono mt-2">{stats.totalLicenses}</p>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold">مقالات Pulse</p>
              <p className="text-3xl font-black text-indigo-400 font-mono mt-2">{stats.totalArticles}</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 text-rose-400"><Loader2 size={40} className="animate-spin" /></div>
          ) : activeTab === 'users' ? (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h2 className="heading-xeriv text-lg font-black text-white flex items-center gap-2">
                  <Users size={20} className="text-rose-400" /> قاعدة بيانات العملاء والمشرفين
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
                    <tr>
                      <th className="py-4 px-6">الاسم</th>
                      <th className="py-4 px-6">البريد الإلكتروني</th>
                      <th className="py-4 px-6">الصلاحية</th>
                      <th className="py-4 px-6">التراخيص</th>
                      <th className="py-4 px-6">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {usersList.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-900/40">
                        <td className="py-4 px-6 font-bold text-white">{u.fullName}</td>
                        <td className="py-4 px-6 font-mono text-xs text-slate-400">{u.email}</td>
                        <td className="py-4 px-6">
                          <span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${
                            u.role === 'admin' ? 'bg-rose-500/20 text-rose-300' : 'bg-cyan-500/10 text-cyan-300'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-mono text-xs">{u.licenses?.length || 0} مفاتيح</td>
                        <td className="py-4 px-6 flex items-center gap-2">
                          <button
                            onClick={() => handleGrantLicense(u._id)}
                            className="bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                          >
                            <PlusCircle size={14} /> منح ترخيص
                          </button>
                          {u._id !== user?.id && (
                            <button
                              onClick={() => handleRoleToggle(u)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                            >
                              <UserCheck size={14} /> تبديل الصلاحية
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
              <h2 className="heading-xeriv text-lg font-black text-white mb-4">المقالات المنشورة في المرصد</h2>
              {articlesList.map((art) => (
                <div key={art._id} className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-white text-sm">{art.articleTitle}</h3>
                    <p className="text-xs text-slate-500 mt-1">{new Date(art.createdAt).toLocaleString('ar-EG')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/article/${art._id}`} className="p-2 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg transition-colors">
                      <ExternalLink size={16} />
                    </Link>
                    <button onClick={() => handleDeleteArticle(art._id)} className="p-2 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;