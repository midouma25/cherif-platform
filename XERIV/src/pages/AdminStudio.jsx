import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PenTool, FileText, Terminal, PlusCircle, Trash2, Edit3,
  LogOut, Hexagon, Crown, ExternalLink, Loader2, CheckCircle2,
  Eye, EyeOff, ArrowUp, ArrowDown, Save, X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import RichArticleRenderer from '../components/RichArticleRenderer';
import SectionContentEditor from '../components/SectionContentEditor';

const emptySection = () => ({ heading: '', body: '', codeSnippet: '', callout: '' });

const AdminStudio = () => {
  const { user, logout, authAxios } = useAuth();
  const navigate = useNavigate();

  const [allUsers, setAllUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('articles');
  const [myArticles, setMyArticles] = useState([]);
  const [mySystems, setMySystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // حالة التحرير للمقالات
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [articleForm, setArticleForm] = useState({
    articleTitle: '',
    articleExcerpt: '',
    category: 'هندسة النظم التقنية',
    tags: 'AI, Architecture, XERIV',
    status: 'published',
    authorId: user?._id || user?.id || 'autofactory',
    sections: [emptySection()]
  });

  useEffect(() => {
    if (user?.role === 'superadmin') {
      authAxios
        .get('/articles/authors')
        .then((res) => {
          if (res.data.success) setAllUsers(res.data.data || []);
        })
        .catch(() => {});
    }
  }, [user]);

  // حالة التحرير للبرامج والأنظمة
  const [editingSystemId, setEditingSystemId] = useState(null);
  const [systemForm, setSystemForm] = useState({
    title: '',
    category: 'Enterprise / AI',
    desc: '',
    results: '',
    tech: 'React, Node.js, MongoDB',
    iconType: 'erp'
  });

  const getRoleLabel = (role) => {
    if (role === 'superadmin') return 'Super Admin';
    if (role === 'admin') return 'Admin';
    return 'Client';
  };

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

  // إدارة فصول المقال الديناميكية بتحديث حالة آمن
  const updateSection = (index, field, value) => {
    setArticleForm((prev) => {
      const updated = [...prev.sections];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sections: updated };
    });
  };

  const addSection = () => {
    setArticleForm((prev) => ({
      ...prev,
      sections: [...prev.sections, emptySection()]
    }));
  };

  const removeSection = (index) => {
    setArticleForm((prev) => {
      if (prev.sections.length === 1) return prev;
      return {
        ...prev,
        sections: prev.sections.filter((_, idx) => idx !== index)
      };
    });
  };

  const moveSection = (index, direction) => {
    setArticleForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.sections.length) return prev;
      const updated = [...prev.sections];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return { ...prev, sections: updated };
    });
  };

  const resetArticleEditor = () => {
    setEditingArticleId(null);
    setPreviewMode(false);
    setArticleForm({
      articleTitle: '',
      articleExcerpt: '',
      category: 'هندسة النظم التقنية',
      tags: 'AI, Architecture, XERIV',
      status: 'published',
      authorId: user?._id || user?.id || 'autofactory',
      sections: [emptySection()]
    });
  };

  const startEditArticle = (art) => {
    setEditingArticleId(art._id);
    setPreviewMode(false);
    setArticleForm({
      articleTitle: art.articleTitle,
      articleExcerpt: art.articleExcerpt,
      category: art.category || 'هندسة النظم التقنية',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : (art.tags || ''),
      status: art.status || 'published',
      authorId: art.author?._id || art.author || 'autofactory',
      sections: art.sections && art.sections.length > 0 ? art.sections : [emptySection()]
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingArticleId) {
        await authAxios.put(`/articles/${editingArticleId}`, articleForm);
        alert('✅ تم تحديث المقال بنجاح!');
      } else {
        await authAxios.post('/articles', articleForm);
        alert(articleForm.status === 'draft' ? '📝 تم حفظ المسودة بنجاح!' : '🚀 تم نشر المقال في XERIV Pulse!');
      }
      resetArticleEditor();
      fetchMyWorks();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل حفظ المقال');
    } finally {
      setSubmitting(false);
    }
  };

  // إدارة البرامج والأنظمة
  const resetSystemEditor = () => {
    setEditingSystemId(null);
    setSystemForm({
      title: '',
      category: 'Enterprise / AI',
      desc: '',
      results: '',
      tech: 'React, Node.js, MongoDB',
      iconType: 'erp'
    });
  };

  const startEditSystem = (sys) => {
    setEditingSystemId(sys._id);
    setSystemForm({
      title: sys.title,
      category: sys.category,
      desc: sys.desc,
      results: sys.results,
      tech: (sys.tech || []).join(', '),
      iconType: sys.iconType || 'erp'
    });
  };

  const handleSaveSystem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingSystemId) {
        await authAxios.put(`/systems/${editingSystemId}`, systemForm);
        alert('✅ تم تحديث بيانات البرنامج!');
      } else {
        await authAxios.post('/systems', systemForm);
        alert('🚀 تم إطلاق البرنامج في واجهة Systems!');
      }
      resetSystemEditor();
      fetchMyWorks();
    } catch (err) {
      alert(err.response?.data?.error || 'فشل حفظ البرنامج');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('هل تريد حذف هذا المقال نهائياً؟')) return;
    try {
      await authAxios.delete(`/articles/${id}`);
      if (editingArticleId === id) resetArticleEditor();
      fetchMyWorks();
    } catch {
      alert('فشل الحذف');
    }
  };

  const handleDeleteSystem = async (id) => {
    if (!window.confirm('هل تريد حذف هذا البرنامج نهائياً؟')) return;
    try {
      await authAxios.delete(`/systems/${id}`);
      if (editingSystemId === id) resetSystemEditor();
      fetchMyWorks();
    } catch {
      alert('فشل الحذف');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      {/* الشريط الجانبي */}
      <aside className="w-72 bg-[#0b1120] border-l border-indigo-500/20 flex flex-col shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <Hexagon size={24} className="text-indigo-400" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>
          <span className="text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-2.5 py-1 rounded uppercase">
            CMS Studio
          </span>
        </div>

        <div className="p-6 border-b border-slate-800/60 bg-indigo-950/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">
              <PenTool size={20} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-[11px] text-indigo-400 font-mono truncate">Knowledge Architect</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('articles')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'articles'
                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <FileText size={18} /> قاعدة المقالات ({myArticles.length})
          </button>

          <button
            onClick={() => setActiveTab('systems')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'systems'
                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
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

      {/* منطقة العمل الرئيسية */}
      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="heading-xeriv text-3xl font-black text-white">استوديو النشر والهندسة المعرفية</h1>
              <p className="text-sm text-slate-400 mt-1">
                أنشئ مقالات متعددة الفصول مدعومة بالجداول التفاعلية والأكواد البرمجية، وعدّل منشوراتك وبرامجك في أي وقت.
              </p>
            </div>
            {activeTab === 'articles' && (
              <button
                type="button"
                onClick={() => setPreviewMode(!previewMode)}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 w-fit cursor-pointer"
              >
                {previewMode ? (
                  <>
                    <EyeOff size={16} /> العودة للمحرر
                  </>
                ) : (
                  <>
                    <Eye size={16} /> معاينة حية للمقال
                  </>
                )}
              </button>
            )}
          </div>

          {activeTab === 'articles' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              {/* المحرر أو المعاينة الحية */}
              <div className="xl:col-span-8">
                {previewMode ? (
                  <div className="bg-[#0b1120] border border-cyan-500/30 rounded-3xl p-8 space-y-6">
                    <div className="flex items-center gap-3 text-xs font-bold text-indigo-400">
                      <span>{articleForm.category}</span>
                      <span>•</span>
                      <span className="uppercase">
                        {articleForm.status === 'draft' ? 'مسودة' : 'جاهز للنشر'}
                      </span>
                    </div>
                    <h2 className="heading-xeriv text-3xl font-black text-white">
                      {articleForm.articleTitle || 'عنوان المقال سيظهر هنا...'}
                    </h2>
                    <p className="text-slate-400 text-base border-b border-slate-800 pb-6">
                      {articleForm.articleExcerpt || 'المقتطف التعريفي للمقال...'}
                    </p>
                    <div className="space-y-8">
                      {articleForm.sections.map((sec, i) => (
                        <div key={i} className="space-y-4">
                          <h3 className="heading-xeriv text-xl font-black text-cyan-400">
                            {sec.heading || `الفصل ${i + 1}`}
                          </h3>
                          <RichArticleRenderer section={sec} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSaveArticle}
                    className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="heading-xeriv text-lg font-black text-white flex items-center gap-2">
                        {editingArticleId ? (
                          <>
                            <Edit3 size={20} className="text-amber-400" /> تعديل مقال قائم
                          </>
                        ) : (
                          <>
                            <PlusCircle size={20} className="text-indigo-400" /> صياغة مقال جديد
                          </>
                        )}
                      </h2>
                      {editingArticleId && (
                        <button
                          type="button"
                          onClick={resetArticleEditor}
                          className="text-xs text-rose-400 hover:underline flex items-center gap-1"
                        >
                          <X size={14} /> إلغاء التعديل
                        </button>
                      )}
                    </div>

                    {/* البيانات الأساسية للمقال */}
                    <div className="space-y-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
                      <input
                        type="text"
                        required
                        placeholder="عنوان المقال الرئيسي (SEO Headline)"
                        value={articleForm.articleTitle}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, articleTitle: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-white font-bold outline-none focus:border-indigo-500"
                      />
                      <textarea
                        required
                        rows={2}
                        placeholder="مقتطف موجز يظهر في بطاقة المقال في المرصد..."
                        value={articleForm.articleExcerpt}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, articleExcerpt: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-indigo-500"
                      />
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <select
                          value={articleForm.category}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, category: e.target.value })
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
                          placeholder="الوسوم (React, AI, Security)"
                          value={articleForm.tags}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, tags: e.target.value })
                          }
                          className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500"
                        />
                        <select
                          value={articleForm.status}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, status: e.target.value })
                          }
                          className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-bold text-amber-300 outline-none"
                        >
                          <option value="published">نشر مباشر (Published)</option>
                          <option value="draft">حفظ كمسودة (Draft)</option>
                        </select>
                      </div>
                    </div>

                    {/* الفصول والكتل الديناميكية */}
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-slate-300">
                          فصول المقال ({articleForm.sections.length})
                        </h3>
                        <button
                          type="button"
                          onClick={addSection}
                          className="bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                        >
                          <PlusCircle size={14} /> إضافة فصل جديد
                        </button>
                      </div>

                      {articleForm.sections.map((section, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3 relative"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                            <span className="text-xs font-black text-indigo-400 font-mono">
                              Section #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => moveSection(idx, -1)}
                                disabled={idx === 0}
                                className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSection(idx, 1)}
                                disabled={idx === articleForm.sections.length - 1}
                                className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowDown size={13} />
                              </button>
                              {articleForm.sections.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeSection(idx)}
                                  className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </div>

                          <input
                            type="text"
                            required
                            placeholder={`عنوان الفصل ${idx + 1}`}
                            value={section.heading}
                            onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white font-bold outline-none focus:border-indigo-500"
                          />

                          {/* المحرر الهجين للجداول والنصوص والأكواد والملاحظات */}
                          <SectionContentEditor
                            section={section}
                            index={idx}
                            onChange={updateSection}
                          />
                        </div>
                      ))}
                    </div>

                    {user?.role === 'superadmin' && (
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 space-y-1.5">
                        <label className="text-xs font-black text-amber-300 block">
                          👑 إسناد المقال إلى حساب (امتياز السوبر أدمن):
                        </label>
                        <select
                          value={articleForm.authorId || 'autofactory'}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, authorId: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2.5 text-xs font-bold text-white outline-none"
                        >
                          <option value="autofactory">🤖 XERIV AutoFactory (النظام الآلي)</option>
                          {allUsers.map((u) => {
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
                    )}

                    <button
                      disabled={submitting}
                      type="submit"
                      className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                    >
                      <Save size={18} />
                      {submitting
                        ? 'جاري المعالجة...'
                        : editingArticleId
                        ? 'حفظ التعديلات على المقال'
                        : 'اعتماد ونشر المقال'}
                    </button>
                  </form>
                )}
              </div>

              {/* قائمة مقالاتي مع خيارات التعديل والحذف */}
              <div className="xl:col-span-4 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4 h-fit">
                <h2 className="heading-xeriv text-lg font-black text-white">
                  أرشيف مقالاتي ({myArticles.length})
                </h2>
                {loading ? (
                  <Loader2 size={28} className="animate-spin text-indigo-400" />
                ) : myArticles.length === 0 ? (
                  <p className="text-xs text-slate-500">لم تقم بإنشاء أي مقال بعد.</p>
                ) : (
                  <div className="space-y-3">
                    {myArticles.map((art) => (
                      <div
                        key={art._id}
                        className="bg-slate-900/70 border border-slate-800 p-4 rounded-2xl space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-white text-sm leading-snug">
                            {art.articleTitle}
                          </h3>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded shrink-0 ${
                              art.status === 'draft'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {art.status === 'draft' ? 'مسودة' : 'منشور'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                          <span className="text-[11px] text-slate-500">
                            {art.sections?.length || 0} فصول
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => startEditArticle(art)}
                              title="تعديل المقال"
                              className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                            >
                              <Edit3 size={13} /> تعديل
                            </button>
                            <Link
                              to={`/article/${art._id}`}
                              className="p-1.5 bg-slate-800 hover:bg-indigo-600 rounded-lg text-slate-300 hover:text-white"
                            >
                              <ExternalLink size={14} />
                            </Link>
                            <button
                              onClick={() => handleDeleteArticle(art._id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* قسم إدارة البرامج والأنظمة */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleSaveSystem}
                className="lg:col-span-6 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="heading-xeriv text-lg font-black text-white flex items-center gap-2">
                    {editingSystemId ? (
                      <>
                        <Edit3 size={20} className="text-amber-400" /> تعديل برنامج
                      </>
                    ) : (
                      <>
                        <PlusCircle size={20} className="text-cyan-400" /> إضافة برنامج جديد
                      </>
                    )}
                  </h2>
                  {editingSystemId && (
                    <button
                      type="button"
                      onClick={resetSystemEditor}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      إلغاء
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="اسم البرنامج"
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
                    <option value="erp">نظام إداري (ERP)</option>
                    <option value="bot">بوت تداول/تحليل (Bot)</option>
                    <option value="ai">ذكاء اصطناعي (AI)</option>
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
                  placeholder="النتيجة المحققة"
                  value={systemForm.results}
                  onChange={(e) => setSystemForm({ ...systemForm, results: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <input
                  type="text"
                  placeholder="التقنيات (React, Python, Docker)"
                  value={systemForm.tech}
                  onChange={(e) => setSystemForm({ ...systemForm, tech: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan-500"
                />
                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-3.5 rounded-xl transition-all"
                >
                  {submitting
                    ? 'جاري الحفظ...'
                    : editingSystemId
                    ? 'حفظ تعديلات البرنامج'
                    : 'إطلاق البرنامج في Systems'}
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
                    <div
                      key={sys._id}
                      className="bg-slate-900/70 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-bold text-white text-sm flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400" /> {sys.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-1">{sys.category}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => startEditSystem(sys)}
                          className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-slate-950 rounded-lg text-xs font-bold"
                        >
                          تعديل
                        </button>
                        <button
                          onClick={() => handleDeleteSystem(sys._id)}
                          className="p-2 bg-rose-500/10 hover:bg-rose-600 rounded-lg text-rose-400 hover:text-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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