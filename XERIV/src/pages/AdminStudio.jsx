import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PenTool, FileText, Terminal, PlusCircle, Trash2,
  LogOut, Hexagon, Crown, ExternalLink, Loader2, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminStudio = () => {
  const { user, logout, authAxios } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('articles');
  const [myArticles, setMyArticles] = useState([]);
  const [mySystems, setMySystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // نموذج مقال جديد
  const [articleForm, setArticleForm] = useState({
    articleTitle: '',
    articleExcerpt: '',
    sectionHeading: '',
    sectionBody: ''
  });

  // نموذج برنامج/نظام جديد
  const [systemForm, setSystemForm] = useState({
    title: '',
    category: 'Enterprise / AI',
    desc: '',
    results: '',
    tech: 'React, Node.js, MongoDB',
    iconType: 'erp'
  });

  const fetchMyWorks = async () => {
    setLoading(true);
    try {
      const [artRes, sysRes] = await Promise.all([
        authAxios.get('/articles/my'),
        authAxios.get('/systems/my')
      ]);
      if (artRes.data.success) setMyArticles(artRes.data.data);
      if (sysRes.data.success) setMySystems(sysRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyWorks();
  }, []);

  const handlePublishArticle = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authAxios.post('/articles', {
        articleTitle: articleForm.articleTitle,
        articleExcerpt: articleForm.articleExcerpt,
        sections: [{ heading: articleForm.sectionHeading, body: articleForm.sectionBody }]
      });
      setArticleForm({ articleTitle: '', articleExcerpt: '', sectionHeading: '', sectionBody: '' });
      fetchMyWorks();
      alert('✅ تم نشر مقالك بنجاح في مرصد XERIV Pulse');
    } catch (err) {
      alert(err.response?.data?.error || 'فشل نشر المقال');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishSystem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authAxios.post('/systems', systemForm);
      setSystemForm({ title: '', category: 'Enterprise / AI', desc: '', results: '', tech: 'React, Node.js', iconType: 'erp' });
      fetchMyWorks();
      alert('✅ تم نشر برنامجك بنجاح في واجهة XERIV Systems');
    } catch (err) {
      alert(err.response?.data?.error || 'فشل إضافة البرنامج');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('هل تريد حذف هذا المقال من مقالاتك؟')) return;
    try {
      await authAxios.delete(`/articles/${id}`);
      fetchMyWorks();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  const handleDeleteSystem = async (id) => {
    if (!window.confirm('هل تريد حذف هذا البرنامج؟')) return;
    try {
      await authAxios.delete(`/systems/${id}`);
      fetchMyWorks();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      <aside className="w-72 bg-[#0b1120] border-l border-indigo-500/20 flex flex-col shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <Hexagon size={24} className="text-indigo-400" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>
          <span className="text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-2.5 py-1 rounded uppercase">
            Admin Studio
          </span>
        </div>

        <div className="p-6 border-b border-slate-800/60 bg-indigo-950/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">
              <PenTool size={20} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-[11px] text-indigo-400 font-mono truncate">Creator & Publisher</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('articles')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'articles' ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <FileText size={18} /> مقالاتي ({myArticles.length})
          </button>

          <button
            onClick={() => setActiveTab('systems')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'systems' ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Terminal size={18} /> برامجي وأنظمتي ({mySystems.length})
          </button>

          {user?.role === 'superadmin' && (
            <Link
              to="/super-admin"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-amber-400 hover:bg-amber-500/10 transition-all"
            >
              <Crown size={18} /> العودة للقيادة السيادية
            </Link>
          )}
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
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="border-b border-slate-800 pb-6">
            <h1 className="heading-xeriv text-3xl font-black text-white">استوديو الأدمن (Admin Workspace)</h1>
            <p className="text-sm text-slate-400 mt-1">انشر مقالاتك التقنية في Pulse وأطلق برمجياتك الخاصة في Systems.</p>
          </div>

          {activeTab === 'articles' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handlePublishArticle} className="lg:col-span-6 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
                <h2 className="heading-xeriv text-lg font-black text-white flex items-center gap-2">
                  <PlusCircle size={20} className="text-indigo-400" /> نشر مقال جديد
                </h2>
                <input
                  type="text"
                  required
                  placeholder="عنوان المقال الرئيسي"
                  value={articleForm.articleTitle}
                  onChange={(e) => setArticleForm({ ...articleForm, articleTitle: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  required
                  placeholder="مقتطف قصير يظهر في البطاقة"
                  value={articleForm.articleExcerpt}
                  onChange={(e) => setArticleForm({ ...articleForm, articleExcerpt: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  required
                  placeholder="عنوان الفصل الأول"
                  value={articleForm.sectionHeading}
                  onChange={(e) => setArticleForm({ ...articleForm, sectionHeading: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-indigo-500"
                />
                <textarea
                  required
                  rows={5}
                  placeholder="محتوى المقال التفصيلي..."
                  value={articleForm.sectionBody}
                  onChange={(e) => setArticleForm({ ...articleForm, sectionBody: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-indigo-500"
                />
                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3.5 rounded-xl transition-all"
                >
                  {submitting ? 'جاري النشر...' : 'نشر المقال في Pulse'}
                </button>
              </form>

              <div className="lg:col-span-6 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
                <h2 className="heading-xeriv text-lg font-black text-white">مقالاتي المنشورة</h2>
                {loading ? (
                  <Loader2 size={28} className="animate-spin text-indigo-400" />
                ) : myArticles.length === 0 ? (
                  <p className="text-xs text-slate-500">لم تقم بنشر أي مقال بعد.</p>
                ) : (
                  myArticles.map((art) => (
                    <div key={art._id} className="bg-slate-900/70 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-3">
                      <div className="overflow-hidden">
                        <h3 className="font-bold text-white text-sm truncate">{art.articleTitle}</h3>
                        <p className="text-[11px] text-slate-500 mt-1">{new Date(art.createdAt).toLocaleDateString('ar-EG')}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link to={`/article/${art._id}`} className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-lg text-slate-300 hover:text-white">
                          <ExternalLink size={15} />
                        </Link>
                        <button onClick={() => handleDeleteArticle(art._id)} className="p-2 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handlePublishSystem} className="lg:col-span-6 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
                <h2 className="heading-xeriv text-lg font-black text-white flex items-center gap-2">
                  <PlusCircle size={20} className="text-cyan-400" /> إضافة برنامج أو نظام جديد
                </h2>
                <input
                  type="text"
                  required
                  placeholder="اسم البرنامج (مثال: XERIV Smart CRM)"
                  value={systemForm.title}
                  onChange={(e) => setSystemForm({ ...systemForm, title: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="التصنيف (مثال: SaaS / AI)"
                    value={systemForm.category}
                    onChange={(e) => setSystemForm({ ...systemForm, category: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                  />
                  <select
                    value={systemForm.iconType}
                    onChange={(e) => setSystemForm({ ...systemForm, iconType: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-cyan-400 font-bold outline-none"
                  >
                    <option value="erp">أيقونة نظام إداري (ERP)</option>
                    <option value="bot">أيقونة تداول/تحليل (Bot)</option>
                    <option value="ai">أيقونة ذكاء اصطناعي (AI)</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="وصف النظام ومميزاته الهندسية..."
                  value={systemForm.desc}
                  onChange={(e) => setSystemForm({ ...systemForm, desc: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <input
                  type="text"
                  required
                  placeholder="النتيجة المحققة (مثال: توفير 70% من وقت التشغيل)"
                  value={systemForm.results}
                  onChange={(e) => setSystemForm({ ...systemForm, results: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <input
                  type="text"
                  placeholder="التقنيات مفصولة بفاصلة (React, Python, Docker)"
                  value={systemForm.tech}
                  onChange={(e) => setSystemForm({ ...systemForm, tech: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-3.5 rounded-xl transition-all"
                >
                  {submitting ? 'جاري الإطلاق...' : 'إطلاق البرنامج في Systems'}
                </button>
              </form>

              <div className="lg:col-span-6 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4">
                <h2 className="heading-xeriv text-lg font-black text-white">برامجي المنشورة</h2>
                {loading ? (
                  <Loader2 size={28} className="animate-spin text-cyan-400" />
                ) : mySystems.length === 0 ? (
                  <p className="text-xs text-slate-500">لم تقم بنشر أي برنامج بعد.</p>
                ) : (
                  mySystems.map((sys) => (
                    <div key={sys._id} className="bg-slate-900/70 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-white text-sm flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400" /> {sys.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-1">{sys.category}</p>
                      </div>
                      <button onClick={() => handleDeleteSystem(sys._id)} className="p-2 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminStudio;