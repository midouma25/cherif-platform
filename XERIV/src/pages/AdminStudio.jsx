import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import {
    ArrowRight,
    Save,
    Plus,
    Trash2,
    Layers,
    BookOpen,
    Compass,
    Sparkles,
    Code,
    CheckCircle2,
    AlertCircle,
    FileCode,
    UserCheck,
    ChevronDown,
    ChevronUp,
    Terminal,
    Target,
    Wrench,
    Lightbulb,
    Image as ImageIcon,
    Upload,
    Copy,
    Check,
    RefreshCw,
    ExternalLink,
    Loader2,
    X,
    Star,
    Link2
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('data:')
    ) {
        return trimmed;
    }
    return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const createEmptySection = () => ({
    heading: '',
    body: '',
    codeSnippet: '',
    callout: ''
});

const createEmptyPhase = (index = 0) => ({
    timeframe: `المرحلة ${index + 1}`,
    title: '',
    subtitle: '',
    description: '',
    deliverable: '',
    pitfall: '',
    tasks: ['']
});

const createEmptyArsenalItem = () => ({
    title: '',
    type: 'code',
    description: '',
    code: ''
});

const createEmptyModule = (index = 0) => ({
    moduleNumber: index + 1,
    sourceSlideNumber: index + 1,
    title: '',
    goal: '',
    deliverableSummary: '',
    zeroToHeroConcept: {
        simpleExplanation: '',
        realWorldAnalogy: ''
    },
    stepByStepExecution: [
        { title: 'الخطوة الأولى', instruction: '' }
    ],
    practicalAsset: {
        title: '',
        filename: 'blueprint.md',
        content: ''
    },
    masteryPitfall: {
        commonMistake: '',
        proSolution: ''
    }
});

export default function AdminStudio() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const coverFileInputRef = useRef(null);
    const slidesFileInputRef = useRef(null);

    const editId = searchParams.get('edit') || searchParams.get('id') || '';
    const requestedType =
        searchParams.get('type') ||
        searchParams.get('contentType') ||
        searchParams.get('mode') ||
        searchParams.get('tab') ||
        '';

    const [currentUser, setCurrentUser] = useState(null);
    const [authorsList, setAuthorsList] = useState([]);
    const [loadingInitial, setLoadingInitial] = useState(Boolean(editId));
    const [saving, setSaving] = useState(false);
    const [enriching, setEnriching] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [uploadingSlides, setUploadingSlides] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '', viewUrl: '' });

    // نوع المحتوى النشط: 'article' | 'crash_course' | 'deck'
    const [contentMode, setContentMode] = useState(() => {
        if (requestedType === 'deck' || requestedType === 'visual_deck') return 'deck';
        if (
            requestedType === 'crash_course' ||
            requestedType === 'forge' ||
            requestedType === 'business_saas' ||
            requestedType === 'roadmap_steps'
        ) {
            return 'crash_course';
        }
        return 'article';
    });

    // الحقول المشتركة لجميع المسارات
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [category, setCategory] = useState('هندسة النظم التقنية');
    const [tags, setTags] = useState('');
    const [status, setStatus] = useState('published');
    const [selectedAuthorId, setSelectedAuthorId] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [coverUrlInput, setCoverUrlInput] = useState('');

    // حقول المقال وكراش كورس Forge
    const [sections, setSections] = useState([createEmptySection()]);
    const [studioType, setStudioType] = useState('business_saas');
    const [difficulty, setDifficulty] = useState('من الصفر حتى الإطلاق الإنتاجي');
    const [estimatedDuration, setEstimatedDuration] = useState('3 ساعات تطبيقية');
    const [forgeTargetOutcome, setForgeTargetOutcome] = useState('');
    const [prerequisites, setPrerequisites] = useState('');
    const [phases, setPhases] = useState([createEmptyPhase(0)]);
    const [copyPasteArsenal, setCopyPasteArsenal] = useState([createEmptyArsenalItem()]);

    // حقول الكورس التطبيقي المتدرج / الدليل البصري (Decks)
    const [triggerKeyword, setTriggerKeyword] = useState('XERIV');
    const [courseMode, setCourseMode] = useState('build_track');
    const [strategyType, setStrategyType] = useState('zero_to_hero');
    const [deckTargetOutcome, setDeckTargetOutcome] = useState('');
    const [modules, setModules] = useState([createEmptyModule(0)]);
    const [deckImages, setDeckImages] = useState([]);
    const [newImageUrl, setNewImageUrl] = useState('');
    const [expandedModules, setExpandedModules] = useState({ 0: true });

    // نافذة استيراد / تصدير JSON
    const [showJsonModal, setShowJsonModal] = useState(false);
    const [jsonInput, setJsonInput] = useState('');
    const [copiedJson, setCopiedJson] = useState(false);

    const getToken = () =>
        localStorage.getItem('token') || localStorage.getItem('xeriv_token') || '';

    const getHeaders = () => ({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
    });

    const isSuperAdmin = currentUser?.role === 'superadmin';

    // ==========================================
    // دالة رفع الملفات إلى السيرفر (/api/media/upload)
    // ==========================================
    const uploadFilesToServer = async (fileList) => {
        const files = Array.from(fileList || []).filter(Boolean);
        if (files.length === 0) return [];

        const formData = new FormData();
        files.forEach((file) => {
            formData.append('files', file);
        });

        const res = await fetch(`${API_URL}/media/upload`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${getToken()}`
            },
            body: formData
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.error || 'فشل رفع الصور إلى الخادم.');
        }

        if (Array.isArray(data.urls)) return data.urls;
        if (typeof data.url === 'string') return [data.url];
        return [];
    };

    const handleCoverFileChange = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploadingCover(true);
        setFeedback({ type: '', message: '', viewUrl: '' });
        try {
            const uploadedUrls = await uploadFilesToServer([files[0]]);
            if (uploadedUrls.length > 0) {
                setCoverImage(uploadedUrls[0]);
                setFeedback({
                    type: 'success',
                    message: 'تم رفع صورة الغلاف بنجاح. لا تنسَ الضغط على زر الحفظ لتثبيتها.'
                });
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err.message || 'تعذر رفع صورة الغلاف.'
            });
        } finally {
            setUploadingCover(false);
            if (coverFileInputRef.current) {
                coverFileInputRef.current.value = '';
            }
        }
    };

    const handleApplyCoverUrl = () => {
        const trimmed = coverUrlInput.trim();
        if (!trimmed) return;
        setCoverImage(trimmed);
        setCoverUrlInput('');
    };

    const handleSlideFilesChange = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploadingSlides(true);
        setFeedback({ type: '', message: '', viewUrl: '' });
        try {
            const uploadedUrls = await uploadFilesToServer(files);
            if (uploadedUrls.length > 0) {
                setDeckImages((prev) => [...prev, ...uploadedUrls]);
                if (!coverImage) {
                    setCoverImage(uploadedUrls[0]);
                }
                setFeedback({
                    type: 'success',
                    message: `تم رفع (${uploadedUrls.length}) شرائح بصرية بنجاح.`
                });
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err.message || 'تعذر رفع الشرائح البصرية.'
            });
        } finally {
            setUploadingSlides(false);
            if (slidesFileInputRef.current) {
                slidesFileInputRef.current.value = '';
            }
        }
    };

    // 1. التحقق من هوية المستخدم وجلب قائمة المؤلفين
    useEffect(() => {
        const initStudio = async () => {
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
                if (!meData.success || !['admin', 'superadmin'].includes(meData.user?.role)) {
                    navigate('/');
                    return;
                }
                setCurrentUser(meData.user);
                if (!editId) {
                    setSelectedAuthorId(meData.user._id);
                }

                if (meData.user.role === 'superadmin') {
                    const authorsRes = await fetch(`${API_URL}/content/articles/authors`);
                    const authorsData = await authorsRes.json();
                    if (authorsData.success && Array.isArray(authorsData.data)) {
                        setAuthorsList(authorsData.data);
                    }
                }
            } catch (err) {
                console.error('Studio Auth Error:', err);
            }
        };

        initStudio();
    }, [navigate, editId]);

    // 2. تعبئة البيانات في حالة التعديل (Edit Mode)
    const populateFromArticleDoc = (doc) => {
        const isCourse =
            doc.contentType === 'crash_course' ||
            doc.studioType === 'business_saas' ||
            doc.studioType === 'roadmap_steps' ||
            Boolean(doc.courseBlueprint);

        setContentMode(isCourse ? 'crash_course' : 'article');
        setTitle(doc.articleTitle || doc.title || '');
        setExcerpt(doc.articleExcerpt || doc.excerpt || '');
        setCategory(
            doc.category || (isCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية')
        );
        setTags(Array.isArray(doc.tags) ? doc.tags.join(', ') : doc.tags || '');
        setStatus(doc.status || 'published');
        setCoverImage(doc.coverImage || doc.courseBlueprint?.hero?.coverImage || '');

        if (doc.author) {
            setSelectedAuthorId(typeof doc.author === 'object' ? doc.author._id : doc.author);
        } else if (doc.authorId) {
            setSelectedAuthorId(doc.authorId);
        }

        if (Array.isArray(doc.sections) && doc.sections.length > 0) {
            setSections(
                doc.sections.map((s) => ({
                    heading: s.heading || '',
                    body: s.body || '',
                    codeSnippet: s.codeSnippet || '',
                    callout: s.callout || ''
                }))
            );
        } else {
            setSections(isCourse ? [] : [createEmptySection()]);
        }

        if (isCourse) {
            setStudioType(
                doc.studioType === 'roadmap_steps' ? 'roadmap_steps' : 'business_saas'
            );
            const bp = doc.courseBlueprint || {};
            setDifficulty(bp.difficulty || 'من الصفر حتى الإطلاق الإنتاجي');
            setEstimatedDuration(bp.estimatedDuration || '3 ساعات تطبيقية');
            setForgeTargetOutcome(bp.targetOutcome || bp.hero?.targetOutcome || '');
            setPrerequisites(
                Array.isArray(bp.prerequisites)
                    ? bp.prerequisites.join(', ')
                    : bp.prerequisites || ''
            );

            if (Array.isArray(bp.phases) && bp.phases.length > 0) {
                setPhases(
                    bp.phases.map((p, idx) => ({
                        timeframe: p.timeframe || `المرحلة ${idx + 1}`,
                        title: p.title || '',
                        subtitle: p.subtitle || '',
                        description: p.description || p.summary || '',
                        deliverable: p.deliverable || '',
                        pitfall: p.pitfall || '',
                        tasks:
                            Array.isArray(p.tasks) && p.tasks.length > 0
                                ? p.tasks.map((t) =>
                                      typeof t === 'string' ? t : t.title || ''
                                  )
                                : ['']
                    }))
                );
            } else {
                setPhases([createEmptyPhase(0)]);
            }

            if (Array.isArray(bp.copyPasteArsenal) && bp.copyPasteArsenal.length > 0) {
                setCopyPasteArsenal(
                    bp.copyPasteArsenal.map((a) => ({
                        title: a.title || '',
                        type: a.type || 'code',
                        description: a.description || '',
                        code: a.code || a.prompt || a.template || a.content || ''
                    }))
                );
            } else {
                setCopyPasteArsenal([createEmptyArsenalItem()]);
            }
        }
    };

    const populateFromDeckDoc = (doc) => {
        setContentMode('deck');
        const resolvedCourse =
            doc.course || (doc.blueprint?.version === '2.0-course' ? doc.blueprint : null);

        setTitle(
            doc.articleTitle ||
                doc.title ||
                resolvedCourse?.hero?.title ||
                doc.topic ||
                ''
        );
        setExcerpt(
            doc.articleExcerpt ||
                doc.excerpt ||
                resolvedCourse?.hero?.subtitle ||
                doc.caption ||
                ''
        );
        setCategory(doc.category || 'كورسات وأدلة XERIV التطبيقية');
        setTags(Array.isArray(doc.tags) ? doc.tags.join(', ') : doc.tags || '');
        setStatus(doc.status || 'published');
        setCoverImage(doc.coverImage || resolvedCourse?.hero?.coverImage || '');

        if (doc.author) {
            setSelectedAuthorId(typeof doc.author === 'object' ? doc.author._id : doc.author);
        } else if (doc.authorId) {
            setSelectedAuthorId(doc.authorId);
        }

        setTriggerKeyword(
            doc.triggerKeyword ||
                resolvedCourse?.hero?.keyword ||
                resolvedCourse?.keyword ||
                'XERIV'
        );
        setCourseMode(
            doc.courseMode || resolvedCourse?.courseMode || doc.archetype || 'build_track'
        );
        setStrategyType(doc.strategyType || resolvedCourse?.strategyType || 'zero_to_hero');
        setDeckTargetOutcome(
            doc.targetOutcome || resolvedCourse?.hero?.targetOutcome || ''
        );
        setDeckImages(Array.isArray(doc.images) ? doc.images : []);

        if (Array.isArray(resolvedCourse?.modules) && resolvedCourse.modules.length > 0) {
            setModules(
                resolvedCourse.modules.map((m, idx) => ({
                    moduleNumber: m.moduleNumber || idx + 1,
                    sourceSlideNumber: m.sourceSlideNumber || idx + 1,
                    title: m.title || '',
                    goal: m.goal || '',
                    deliverableSummary: m.deliverableSummary || '',
                    zeroToHeroConcept: {
                        simpleExplanation: m.zeroToHeroConcept?.simpleExplanation || '',
                        realWorldAnalogy: m.zeroToHeroConcept?.realWorldAnalogy || ''
                    },
                    stepByStepExecution:
                        Array.isArray(m.stepByStepExecution) &&
                        m.stepByStepExecution.length > 0
                            ? m.stepByStepExecution.map((st, sIdx) =>
                                  typeof st === 'string'
                                      ? { title: `الخطوة ${sIdx + 1}`, instruction: st }
                                      : {
                                            title: st.title || `الخطوة ${sIdx + 1}`,
                                            instruction: st.instruction || ''
                                        }
                              )
                            : [{ title: 'الخطوة الأولى', instruction: '' }],
                    practicalAsset: {
                        title: m.practicalAsset?.title || '',
                        filename: m.practicalAsset?.filename || 'blueprint.md',
                        content: m.practicalAsset?.content || ''
                    },
                    masteryPitfall: {
                        commonMistake: m.masteryPitfall?.commonMistake || '',
                        proSolution: m.masteryPitfall?.proSolution || ''
                    }
                }))
            );
        } else if (Array.isArray(doc.slides) && doc.slides.length > 0) {
            setModules(
                doc.slides.map((s, idx) => ({
                    moduleNumber: s.slideNumber || idx + 1,
                    sourceSlideNumber: s.slideNumber || idx + 1,
                    title: s.title || `الوحدة ${idx + 1}`,
                    goal: s.text || '',
                    deliverableSummary: s.text || '',
                    zeroToHeroConcept: {
                        simpleExplanation: s.deepDive?.deepExplanation || s.text || '',
                        realWorldAnalogy: s.deepDive?.realWorldScenario || ''
                    },
                    stepByStepExecution:
                        Array.isArray(s.deepDive?.actionableSteps) &&
                        s.deepDive.actionableSteps.length > 0
                            ? s.deepDive.actionableSteps.map((step, sIdx) => ({
                                  title: `الخطوة ${sIdx + 1}`,
                                  instruction: step
                              }))
                            : [{ title: 'الخطوة الأولى', instruction: '' }],
                    practicalAsset: {
                        title: s.deepDive?.blueprintTitle || '',
                        filename: s.deepDive?.blueprintTitle || 'template.txt',
                        content: s.deepDive?.blueprintCode || ''
                    },
                    masteryPitfall: {
                        commonMistake: s.deepDive?.proPitfall || '',
                        proSolution: ''
                    }
                }))
            );
        } else {
            setModules([createEmptyModule(0)]);
        }
    };

    useEffect(() => {
        if (!editId) return;

        const fetchEditItem = async () => {
            setLoadingInitial(true);
            try {
                if (location.state?.editItem) {
                    const stItem = location.state.editItem;
                    if (stItem.contentType === 'deck' || requestedType === 'deck') {
                        populateFromDeckDoc(stItem);
                    } else {
                        populateFromArticleDoc(stItem);
                    }
                }

                if (requestedType === 'deck' || requestedType === 'visual_deck') {
                    const res = await fetch(`${API_URL}/content/decks/${editId}`);
                    const data = await res.json();
                    if (data.success && data.data) {
                        populateFromDeckDoc(data.data);
                        setLoadingInitial(false);
                        return;
                    }
                }

                const artRes = await fetch(`${API_URL}/content/articles/${editId}`);
                const artData = await artRes.json();
                if (artData.success && artData.data) {
                    if (artData.data.contentType === 'deck') {
                        populateFromDeckDoc(artData.data);
                    } else {
                        populateFromArticleDoc(artData.data);
                    }
                    setLoadingInitial(false);
                    return;
                }

                const deckRes = await fetch(`${API_URL}/content/decks/${editId}`);
                const deckData = await deckRes.json();
                if (deckData.success && deckData.data) {
                    populateFromDeckDoc(deckData.data);
                }
            } catch (err) {
                console.error('Failed to load item for editing:', err);
                setFeedback({
                    type: 'error',
                    message: 'تعذر تحميل بيانات العنصر المطلوب تعديله.'
                });
            } finally {
                setLoadingInitial(false);
            }
        };

        fetchEditItem();
    }, [editId, requestedType]);

    // تبديل نوع المحتوى في وضع الإنشاء الجديد
    const handleSwitchMode = (nextMode) => {
        if (editId) return;
        setContentMode(nextMode);
        setFeedback({ type: '', message: '', viewUrl: '' });
        if (nextMode === 'article') {
            setCategory('هندسة النظم التقنية');
            if (sections.length === 0) setSections([createEmptySection()]);
        } else if (nextMode === 'crash_course') {
            setCategory('خرائط التنفيذ التقنية');
        } else if (nextMode === 'deck') {
            setCategory('كورسات وأدلة XERIV التطبيقية');
        }
    };

    // ==========================================
    // دوال إدارة الأقسام (Sections)
    // ==========================================
    const updateSection = (idx, field, value) => {
        setSections((prev) =>
            prev.map((sec, i) => (i === idx ? { ...sec, [field]: value } : sec))
        );
    };

    const addSection = () => setSections((prev) => [...prev, createEmptySection()]);

    const removeSection = (idx) => {
        setSections((prev) => prev.filter((_, i) => i !== idx));
    };

    // ==========================================
    // دوال إدارة مراحل كراش كورس Forge (Phases & Arsenal)
    // ==========================================
    const updatePhase = (idx, field, value) => {
        setPhases((prev) =>
            prev.map((ph, i) => (i === idx ? { ...ph, [field]: value } : ph))
        );
    };

    const updatePhaseTask = (phaseIdx, taskIdx, value) => {
        setPhases((prev) =>
            prev.map((ph, i) => {
                if (i !== phaseIdx) return ph;
                const nextTasks = [...ph.tasks];
                nextTasks[taskIdx] = value;
                return { ...ph, tasks: nextTasks };
            })
        );
    };

    const addPhaseTask = (phaseIdx) => {
        setPhases((prev) =>
            prev.map((ph, i) =>
                i === phaseIdx ? { ...ph, tasks: [...ph.tasks, ''] } : ph
            )
        );
    };

    const removePhaseTask = (phaseIdx, taskIdx) => {
        setPhases((prev) =>
            prev.map((ph, i) => {
                if (i !== phaseIdx) return ph;
                return { ...ph, tasks: ph.tasks.filter((_, tIdx) => tIdx !== taskIdx) };
            })
        );
    };

    const addPhase = () => setPhases((prev) => [...prev, createEmptyPhase(prev.length)]);

    const removePhase = (idx) => {
        if (phases.length <= 1) return;
        setPhases((prev) => prev.filter((_, i) => i !== idx));
    };

    const updateArsenalItem = (idx, field, value) => {
        setCopyPasteArsenal((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
        );
    };

    const addArsenalItem = () =>
        setCopyPasteArsenal((prev) => [...prev, createEmptyArsenalItem()]);

    const removeArsenalItem = (idx) => {
        setCopyPasteArsenal((prev) => prev.filter((_, i) => i !== idx));
    };

    // ==========================================
    // دوال إدارة وحدات الكورس التطبيقي (Decks Modules)
    // ==========================================
    const toggleModuleExpand = (idx) => {
        setExpandedModules((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const updateModuleField = (idx, field, value) => {
        setModules((prev) =>
            prev.map((mod, i) => (i === idx ? { ...mod, [field]: value } : mod))
        );
    };

    const updateModuleNested = (idx, group, field, value) => {
        setModules((prev) =>
            prev.map((mod, i) =>
                i === idx
                    ? {
                          ...mod,
                          [group]: {
                              ...(mod[group] || {}),
                              [field]: value
                          }
                      }
                    : mod
            )
        );
    };

    const updateModuleStep = (modIdx, stepIdx, field, value) => {
        setModules((prev) =>
            prev.map((mod, i) => {
                if (i !== modIdx) return mod;
                const nextSteps = mod.stepByStepExecution.map((st, sIdx) =>
                    sIdx === stepIdx ? { ...st, [field]: value } : st
                );
                return { ...mod, stepByStepExecution: nextSteps };
            })
        );
    };

    const addModuleStep = (modIdx) => {
        setModules((prev) =>
            prev.map((mod, i) => {
                if (i !== modIdx) return mod;
                const nextNum = mod.stepByStepExecution.length + 1;
                return {
                    ...mod,
                    stepByStepExecution: [
                        ...mod.stepByStepExecution,
                        { title: `الخطوة ${nextNum}`, instruction: '' }
                    ]
                };
            })
        );
    };

    const removeModuleStep = (modIdx, stepIdx) => {
        setModules((prev) =>
            prev.map((mod, i) => {
                if (i !== modIdx || mod.stepByStepExecution.length <= 1) return mod;
                return {
                    ...mod,
                    stepByStepExecution: mod.stepByStepExecution.filter(
                        (_, sIdx) => sIdx !== stepIdx
                    )
                };
            })
        );
    };

    const addModule = () => {
        const nextIndex = modules.length;
        setModules((prev) => [...prev, createEmptyModule(nextIndex)]);
        setExpandedModules((prev) => ({ ...prev, [nextIndex]: true }));
    };

    const removeModule = (idx) => {
        if (modules.length <= 1) return;
        setModules((prev) =>
            prev
                .filter((_, i) => i !== idx)
                .map((m, newIdx) => ({
                    ...m,
                    moduleNumber: newIdx + 1,
                    sourceSlideNumber: newIdx + 1
                }))
        );
    };

    const addDeckImage = () => {
        const trimmed = newImageUrl.trim();
        if (!trimmed) return;
        setDeckImages((prev) => [...prev, trimmed]);
        if (!coverImage) {
            setCoverImage(trimmed);
        }
        setNewImageUrl('');
    };

    const removeDeckImage = (idx) => {
        setDeckImages((prev) => prev.filter((_, i) => i !== idx));
    };

    // ==========================================
    // بناء الحمولات (Payloads) والحفظ
    // ==========================================
    const buildDeckPayload = () => {
        const cleanCover = coverImage.trim();
        const normalizedModules = modules.map((m, idx) => ({
            moduleNumber: idx + 1,
            sourceSlideNumber: idx + 1,
            title: m.title.trim() || `الوحدة ${idx + 1}`,
            goal: m.goal.trim(),
            deliverableSummary: m.deliverableSummary.trim() || m.goal.trim(),
            zeroToHeroConcept: {
                simpleExplanation: m.zeroToHeroConcept?.simpleExplanation?.trim() || '',
                realWorldAnalogy: m.zeroToHeroConcept?.realWorldAnalogy?.trim() || ''
            },
            stepByStepExecution: (m.stepByStepExecution || [])
                .filter((st) => st.title.trim() || st.instruction.trim())
                .map((st, sIdx) => ({
                    title: st.title.trim() || `الخطوة ${sIdx + 1}`,
                    instruction: st.instruction.trim()
                })),
            practicalAsset: {
                title: m.practicalAsset?.title?.trim() || '',
                filename: m.practicalAsset?.filename?.trim() || 'blueprint.md',
                content: m.practicalAsset?.content || ''
            },
            masteryPitfall: {
                commonMistake: m.masteryPitfall?.commonMistake?.trim() || '',
                proSolution: m.masteryPitfall?.proSolution?.trim() || ''
            }
        }));

        const courseObject = {
            version: '2.0-course',
            courseMode,
            strategyType,
            hero: {
                title: title.trim(),
                subtitle: excerpt.trim(),
                keyword: triggerKeyword.trim() || 'XERIV',
                targetOutcome: deckTargetOutcome.trim(),
                coverImage: cleanCover
            },
            modules: normalizedModules
        };

        const generatedSlides = normalizedModules.map((mod) => ({
            slideNumber: mod.moduleNumber,
            title: mod.title,
            text: mod.goal || mod.deliverableSummary,
            deepDive: {
                deepExplanation: mod.zeroToHeroConcept.simpleExplanation || mod.goal,
                realWorldScenario: mod.zeroToHeroConcept.realWorldAnalogy || excerpt.trim(),
                actionableSteps: mod.stepByStepExecution.map(
                    (st) => `${st.title}: ${st.instruction}`
                ),
                blueprintTitle: mod.practicalAsset.filename || mod.practicalAsset.title,
                blueprintCode: mod.practicalAsset.content,
                proPitfall: mod.masteryPitfall.commonMistake
                    ? `${mod.masteryPitfall.commonMistake} — الحل: ${mod.masteryPitfall.proSolution}`
                    : ''
            }
        }));

        const payload = {
            title: title.trim(),
            articleTitle: title.trim(),
            excerpt: excerpt.trim(),
            articleExcerpt: excerpt.trim(),
            category: category.trim() || 'كورسات وأدلة XERIV التطبيقية',
            tags: tags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            status,
            coverImage: cleanCover,
            triggerKeyword: triggerKeyword.trim() || 'XERIV',
            courseMode,
            strategyType,
            targetOutcome: deckTargetOutcome.trim(),
            images: deckImages,
            course: courseObject,
            slides: generatedSlides,
            isEnriched: true,
            enrichedProvider: 'xeriv-admin-studio-v2'
        };

        if (isSuperAdmin && selectedAuthorId) {
            payload.authorId = selectedAuthorId;
        }

        return payload;
    };

    const buildArticleOrForgePayload = () => {
        const cleanCover = coverImage.trim();
        const cleanSections = sections
            .filter((s) => s.heading.trim() || s.body.trim() || s.codeSnippet.trim())
            .map((s) => ({
                heading: s.heading.trim(),
                body: s.body.trim(),
                codeSnippet: s.codeSnippet,
                callout: s.callout.trim()
            }));

        const payload = {
            articleTitle: title.trim(),
            articleExcerpt: excerpt.trim(),
            category: category.trim(),
            tags: tags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            status,
            coverImage: cleanCover,
            sections: cleanSections,
            contentType: contentMode === 'crash_course' ? 'crash_course' : 'article',
            studioType:
                contentMode === 'crash_course' ? studioType : 'template_binary'
        };

        if (contentMode === 'crash_course') {
            payload.courseBlueprint = {
                archetype: studioType,
                difficulty,
                estimatedDuration,
                targetOutcome: forgeTargetOutcome.trim(),
                prerequisites: prerequisites
                    .split(',')
                    .map((p) => p.trim())
                    .filter(Boolean),
                hero: {
                    title: title.trim(),
                    subtitle: excerpt.trim(),
                    targetOutcome: forgeTargetOutcome.trim(),
                    coverImage: cleanCover
                },
                phases: phases
                    .filter((p) => p.title.trim() || p.description.trim())
                    .map((p, idx) => ({
                        timeframe: p.timeframe.trim() || `المرحلة ${idx + 1}`,
                        title: p.title.trim(),
                        subtitle: p.subtitle.trim(),
                        description: p.description.trim(),
                        deliverable: p.deliverable.trim(),
                        pitfall: p.pitfall.trim(),
                        tasks: (p.tasks || []).map((t) => t.trim()).filter(Boolean)
                    })),
                copyPasteArsenal: copyPasteArsenal
                    .filter((a) => a.title.trim() || a.code.trim())
                    .map((a) => ({
                        title: a.title.trim(),
                        type: a.type,
                        description: a.description.trim(),
                        code: a.code
                    }))
            };
        }

        if (isSuperAdmin && selectedAuthorId) {
            payload.authorId = selectedAuthorId;
        }

        return payload;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setFeedback({ type: '', message: '', viewUrl: '' });

        if (!title.trim()) {
            setFeedback({ type: 'error', message: 'يرجى إدخال عنوان المحتوى أولاً.' });
            return;
        }

        setSaving(true);
        try {
            if (contentMode === 'deck') {
                const deckPayload = buildDeckPayload();
                const endpoint = editId
                    ? `${API_URL}/content/decks/${editId}`
                    : `${API_URL}/content/decks`;
                const method = editId ? 'PUT' : 'POST';

                const res = await fetch(endpoint, {
                    method,
                    headers: getHeaders(),
                    body: JSON.stringify(deckPayload)
                });
                const data = await res.json();

                if (!data.success) {
                    throw new Error(data.error || 'فشل حفظ الكورس التطبيقي.');
                }

                const savedId = data.data?._id || data.deckId || editId;
                setFeedback({
                    type: 'success',
                    message: editId
                        ? 'تم تحديث الكورس التطبيقي وجميع وحداته بنجاح!'
                        : 'تم نشر الكورس التطبيقي في أكاديمية XERIV Decks بنجاح!',
                    viewUrl: `/decks/${savedId}`
                });
            } else {
                const articlePayload = buildArticleOrForgePayload();
                const endpoint = editId
                    ? `${API_URL}/content/articles/${editId}`
                    : `${API_URL}/content/articles`;
                const method = editId ? 'PUT' : 'POST';

                const res = await fetch(endpoint, {
                    method,
                    headers: getHeaders(),
                    body: JSON.stringify(articlePayload)
                });
                const data = await res.json();

                if (!data.success) {
                    throw new Error(data.error || 'فشل حفظ المحتوى.');
                }

                const savedId = data.data?._id || data.articleId || editId;
                const isForge = contentMode === 'crash_course';
                setFeedback({
                    type: 'success',
                    message: editId
                        ? `تم تحديث ${isForge ? 'كراش كورس Forge' : 'المقال التقني'} بنجاح!`
                        : `تم نشر ${isForge ? 'كراش كورس Forge' : 'المقال في Pulse'} بنجاح!`,
                    viewUrl: isForge ? `/forge/${savedId}` : `/article/${savedId}`
                });
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err.message || 'حدث خطأ غير متوقع أثناء الحفظ.'
            });
        } finally {
            setSaving(false);
        }
    };

    // إعادة تعميق الشرائح بالذكاء الاصطناعي لكورس موجود
    const handleAiEnrichDeck = async () => {
        if (!editId || contentMode !== 'deck') return;
        setEnriching(true);
        setFeedback({ type: '', message: '', viewUrl: '' });
        try {
            const res = await fetch(`${API_URL}/content/decks/${editId}/enrich`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ force: true })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error || 'فشل التوليد بالذكاء الاصطناعي.');
            if (data.data) {
                populateFromDeckDoc(data.data);
            }
            setFeedback({
                type: 'success',
                message: 'تم إعادة توليد وتعميق الشروحات الهندسية بالذكاء الاصطناعي بنجاح!'
            });
        } catch (err) {
            setFeedback({ type: 'error', message: err.message });
        } finally {
            setEnriching(false);
        }
    };

    // استيراد / تصدير JSON
    const openJsonModal = () => {
        const currentObj =
            contentMode === 'deck' ? buildDeckPayload() : buildArticleOrForgePayload();
        setJsonInput(JSON.stringify(currentObj, null, 2));
        setShowJsonModal(true);
    };

    const handleApplyJson = () => {
        try {
            const parsed = JSON.parse(jsonInput);
            if (
                parsed.course ||
                parsed.contentType === 'deck' ||
                Array.isArray(parsed.modules) ||
                Array.isArray(parsed.slides)
            ) {
                const normalized = parsed.modules
                    ? { ...parsed, course: { version: '2.0-course', modules: parsed.modules } }
                    : parsed;
                populateFromDeckDoc(normalized);
            } else {
                populateFromArticleDoc(parsed);
            }
            setShowJsonModal(false);
            setFeedback({
                type: 'success',
                message: 'تم استيراد هيكل JSON إلى محرر الاستوديو بنجاح. راجعه ثم اضغط حفظ.'
            });
        } catch (err) {
            alert('صيغة JSON غير صالحة: ' + err.message);
        }
    };

    const handleCopyJson = () => {
        navigator.clipboard.writeText(jsonInput);
        setCopiedJson(true);
        setTimeout(() => setCopiedJson(false), 2000);
    };

    const dashboardBackPath = isSuperAdmin ? '/super-admin' : '/admin';
    const previewCoverUrl = resolveMediaUrl(coverImage);

    if (loadingInitial) {
        return (
            <div
                dir="rtl"
                className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center"
            >
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
                    <p className="text-slate-400 font-medium">
                        جاري تحميل بيئة التحرير الهندسية...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100 pb-24">
            {/* الشريط العلوي الثابت */}
            <header className="sticky top-0 z-40 bg-[#080D1B]/95 backdrop-blur-xl border-b border-slate-800/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to={dashboardBackPath}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 transition"
                            title="العودة للوحة القيادة"
                        >
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                    XERIV STUDIO v2.6
                                </span>
                                {editId && (
                                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        وضع التعديل المباشر
                                    </span>
                                )}
                            </div>
                            <h1 className="text-lg sm:text-xl font-black text-white mt-1">
                                {editId
                                    ? 'تعديل وهندسة المحتوى المنشور'
                                    : 'استوديو الإنتاج المعرفي والتطبيقي'}
                            </h1>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={openJsonModal}
                            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
                        >
                            <FileCode className="w-4 h-4 text-purple-400" />
                            <span>JSON استيراد / تصدير</span>
                        </button>

                        {editId && contentMode === 'deck' && (
                            <button
                                type="button"
                                onClick={handleAiEnrichDeck}
                                disabled={enriching}
                                className="px-3.5 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs sm:text-sm font-semibold flex items-center gap-2 transition disabled:opacity-50"
                            >
                                <RefreshCw
                                    className={`w-4 h-4 ${enriching ? 'animate-spin' : ''}`}
                                />
                                <span>
                                    {enriching ? 'جاري التوليد...' : 'تعميق بالذكاء الاصطناعي'}
                                </span>
                            </button>
                        )}

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-sm font-semibold text-slate-200 focus:outline-none focus:border-cyan-500"
                        >
                            <option value="published">منشور مباشرة (Published)</option>
                            <option value="draft">مسودة مخفية (Draft)</option>
                        </select>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || uploadingCover || uploadingSlides}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-l from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            <span>
                                {saving
                                    ? 'جاري الحفظ...'
                                    : editId
                                    ? 'حفظ التعديلات'
                                    : 'نشر في المنصة'}
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
                {/* رسائل الحالة والنجاح */}
                {feedback.message && (
                    <div
                        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                            feedback.type === 'error'
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            {feedback.type === 'error' ? (
                                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                            ) : (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                            )}
                            <span className="font-bold text-sm">{feedback.message}</span>
                        </div>
                        {feedback.viewUrl && (
                            <Link
                                to={feedback.viewUrl}
                                className="px-4 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs flex items-center gap-1.5 hover:bg-emerald-400 transition"
                            >
                                <span>معاينة الصفحة المنشورة</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                        )}
                    </div>
                )}

                {/* محول المسارات الثلاثة (يظهر في وضع الإنشاء الجديد) */}
                {!editId && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('article')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'article'
                                    ? 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400">
                                <BookOpen className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    مقال تقني (XERIV Pulse)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    تحليلات هندسية معمقة، مقارنات معمارية، ومقتطفات برمجية موثقة.
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSwitchMode('crash_course')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'crash_course'
                                    ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400">
                                <Compass className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    كراش كورس (XERIV Forge)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    مخططات بناء SaaS وخرائط تنفيذ مرحلية مع ترسانة أكواد جاهزة للنسخ.
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSwitchMode('deck')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'deck'
                                    ? 'bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-purple-500/15 text-purple-400">
                                <Layers className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    كورس تطبيقي متدرج (Decks)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    وحدات تعليمية من الصفر للاحتراف، خطوات عملية، وأصول قابلة للتحميل.
                                </p>
                            </div>
                        </button>
                    </div>
                )}

                {/* البطاقة الأساسية: الهوية والبيانات الوصفية + صورة الغلاف لجميع المسارات */}
                <section className="bg-[#0B1120] border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                        <div className="flex items-center gap-2.5">
                            <Sparkles className="w-5 h-5 text-cyan-400" />
                            <h2 className="text-lg font-black text-white">
                                الهوية الأساسية والبيانات التعريفية
                            </h2>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                            TYPE: {contentMode.toUpperCase()}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                العنوان الرئيسي *
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder={
                                    contentMode === 'deck'
                                        ? 'مثال: الدليل الهندسي الشامل لبناء وكيل ذكاء اصطناعي مستقل من الصفر'
                                        : contentMode === 'crash_course'
                                        ? 'مثال: خارطة بناء وإطلاق منصة SaaS متكاملة خلال 14 يوماً'
                                        : 'مثال: هندسة الموجهات المتعددة (Model Routing) في أنظمة الذكاء الاصطناعي الهجينة'
                                }
                                className="w-full px-4 py-3.5 rounded-xl bg-[#060913] border border-slate-800 text-white font-bold focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                الملخص التنفيذي / الوصف التمهيدي
                            </label>
                            <textarea
                                rows={3}
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                placeholder="وصف مركز يوضح القيمة الهندسية والنتيجة العملية التي سيحصل عليها القارئ أو المتدرب..."
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        {/* قسم رفع صورة الغلاف لجميع المسارات (Pulse / Forge / Decks) */}
                        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#060913] border border-slate-800/90 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <label className="flex items-center gap-2 text-xs font-black text-cyan-300">
                                    <ImageIcon className="w-4 h-4 text-cyan-400" />
                                    <span>
                                        صورة الغلاف الرئيسية ({contentMode === 'deck'
                                            ? 'غلاف الكورس / الدليل'
                                            : contentMode === 'crash_course'
                                            ? 'غلاف كراش كورس Forge'
                                            : 'غلاف المقال في Pulse'})
                                    </span>
                                </label>
                                {coverImage && (
                                    <button
                                        type="button"
                                        onClick={() => setCoverImage('')}
                                        className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                        <span>إزالة الغلاف</span>
                                    </button>
                                )}
                            </div>

                            <input
                                ref={coverFileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleCoverFileChange}
                                className="hidden"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                                {/* معاينة صورة الغلاف */}
                                <div className="md:col-span-5">
                                    {previewCoverUrl ? (
                                        <div className="relative group aspect-video rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
                                            <img
                                                src={previewCoverUrl}
                                                alt="Cover Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => coverFileInputRef.current?.click()}
                                                    className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black"
                                                >
                                                    تغيير الصورة
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCoverImage('')}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black"
                                                >
                                                    حذف
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => coverFileInputRef.current?.click()}
                                            className="aspect-video rounded-2xl border-2 border-dashed border-slate-800 hover:border-cyan-500/50 bg-[#0B1120]/60 flex flex-col items-center justify-center gap-2 cursor-pointer transition p-4 text-center"
                                        >
                                            {uploadingCover ? (
                                                <>
                                                    <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
                                                    <span className="text-xs font-bold text-cyan-300">
                                                        جاري رفع صورة الغلاف...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-7 h-7 text-slate-500" />
                                                    <span className="text-xs font-bold text-slate-300">
                                                        اضغط لرفع صورة غلاف من جهازك
                                                    </span>
                                                    <span className="text-[11px] text-slate-500">
                                                        PNG, JPG, WEBP (حتى 15MB)
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* أزرار الرفع وإدخال الرابط البديل */}
                                <div className="md:col-span-7 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <button
                                            type="button"
                                            disabled={uploadingCover}
                                            onClick={() => coverFileInputRef.current?.click()}
                                            className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-black flex items-center gap-2 transition disabled:opacity-50"
                                        >
                                            {uploadingCover ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Upload className="w-4 h-4" />
                                            )}
                                            <span>
                                                {uploadingCover
                                                    ? 'جاري الرفع...'
                                                    : 'رفع صورة غلاف من الجهاز'}
                                            </span>
                                        </button>
                                    </div>

                                    <div className="space-y-1.5">
                                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                            <Link2 className="w-3 h-3" />
                                            <span>أو ألصق رابط صورة غلاف مباشر (URL):</span>
                                        </span>
                                        <div className="flex gap-2">
                                            <input
                                                type="url"
                                                dir="ltr"
                                                value={coverUrlInput}
                                                onChange={(e) => setCoverUrlInput(e.target.value)}
                                                placeholder="https://example.com/cover.webp"
                                                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleApplyCoverUrl}
                                                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition"
                                            >
                                                تعيين الرابط
                                            </button>
                                        </div>
                                    </div>

                                    {coverImage && (
                                        <p
                                            dir="ltr"
                                            className="text-[11px] font-mono text-emerald-400/90 truncate bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800/80"
                                        >
                                            {coverImage}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                التصنيف (Category)
                            </label>
                            <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                الوسوم (Tags — مفصولة بفاصلة)
                            </label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="AI Agents, Node.js, Architecture, Automation"
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        {/* إسناد المؤلف للسوبر أدمن */}
                        {isSuperAdmin && (
                            <div className="lg:col-span-2 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                                <label className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-2">
                                    <UserCheck className="w-4 h-4" />
                                    <span>إسناد الملكية والتأليف (صلاحية السوبر أدمن السيادية)</span>
                                </label>
                                <select
                                    value={selectedAuthorId}
                                    onChange={(e) => setSelectedAuthorId(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-amber-500"
                                >
                                    <option value="autofactory">
                                        XERIV AutoFactory (مصنع الأتمتة الذكي)
                                    </option>
                                    {authorsList.map((u) => (
                                        <option key={u._id} value={u._id}>
                                            {u.fullName} ({u.email}) — [{u.role}]
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </section>

                {/* ========================================================== */}
                {/* القسم الخاص بـ: كراش كورس تطبيقي (XERIV Forge)            */}
                {/* ========================================================== */}
                {contentMode === 'crash_course' && (
                    <section className="bg-[#0B1120] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <Compass className="w-5 h-5 text-emerald-400" />
                                <h2 className="text-lg font-black text-white">
                                    هندسة مخطط الكراش كورس (Forge Blueprint)
                                </h2>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setStudioType('business_saas')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                        studioType === 'business_saas'
                                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                            : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                >
                                    بناء نظام SaaS متكامل
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStudioType('roadmap_steps')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                        studioType === 'roadmap_steps'
                                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                            : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                >
                                    خارطة تنفيذ مرحلية
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    مستوى الكورس
                                </label>
                                <input
                                    type="text"
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المدة المقدرة للإنجاز
                                </label>
                                <input
                                    type="text"
                                    value={estimatedDuration}
                                    onChange={(e) => setEstimatedDuration(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المتطلبات المسبقة (مفصولة بفاصلة)
                                </label>
                                <input
                                    type="text"
                                    value={prerequisites}
                                    onChange={(e) => setPrerequisites(e.target.value)}
                                    placeholder="Node.js, حساب OpenRouter, أساسيات REST API"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المخرج النهائي الملموس (Target Deliverable)
                                </label>
                                <input
                                    type="text"
                                    value={forgeTargetOutcome}
                                    onChange={(e) => setForgeTargetOutcome(e.target.value)}
                                    placeholder="امتلاك نظام إنتاجي يعمل بكامل طاقته وقابل للتوسع والبيع..."
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* مراحل التنفيذ (Phases) */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-emerald-300 text-base">
                                    مراحل التنفيذ العملي ({phases.length})
                                </h3>
                                <button
                                    type="button"
                                    onClick={addPhase}
                                    className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة مرحلة جديدة</span>
                                </button>
                            </div>

                            {phases.map((phase, pIdx) => (
                                <div
                                    key={pIdx}
                                    className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-black">
                                            المرحلة #{pIdx + 1}
                                        </span>
                                        {phases.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removePhase(pIdx)}
                                                className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                الإطار الزمني / الترقيم
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.timeframe}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'timeframe', e.target.value)
                                                }
                                                placeholder="اليوم 1 - 2"
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs text-slate-400 mb-1">
                                                عنوان المرحلة
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.title}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'title', e.target.value)
                                                }
                                                placeholder="تأسيس البنية التحتية وقاعدة البيانات"
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs text-slate-400 mb-1">
                                            الشرح الهندسي للمرحلة
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={phase.description}
                                            onChange={(e) =>
                                                updatePhase(pIdx, 'description', e.target.value)
                                            }
                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-slate-200"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                المخرج القابل للتسليم في نهاية المرحلة
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.deliverable}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'deliverable', e.target.value)
                                                }
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-emerald-300"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                تحذير هندسي (Pitfall لتجنبه)
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.pitfall}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'pitfall', e.target.value)
                                                }
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-amber-300"
                                            />
                                        </div>
                                    </div>

                                    {/* مهام المرحلة */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-400">
                                                قائمة المهام التطبيقية
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => addPhaseTask(pIdx)}
                                                className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                                <span>إضافة مهمة</span>
                                            </button>
                                        </div>
                                        {phase.tasks.map((task, tIdx) => (
                                            <div key={tIdx} className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={task}
                                                    onChange={(e) =>
                                                        updatePhaseTask(
                                                            pIdx,
                                                            tIdx,
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder={`المهمة ${tIdx + 1}...`}
                                                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
                                                />
                                                {phase.tasks.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removePhaseTask(pIdx, tIdx)
                                                        }
                                                        className="p-2 text-slate-500 hover:text-rose-400"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ترسانة الأكواد والقوالب الجاهزة (Copy-Paste Arsenal) */}
                        <div className="space-y-4 pt-4 border-t border-slate-800">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-cyan-300 text-base flex items-center gap-2">
                                    <Terminal className="w-4 h-4" />
                                    <span>
                                        ترسانة الأكواد والقوالب الجاهزة للنسخ ({copyPasteArsenal.length})
                                    </span>
                                </h3>
                                <button
                                    type="button"
                                    onClick={addArsenalItem}
                                    className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة قالب / كود</span>
                                </button>
                            </div>

                            {copyPasteArsenal.map((item, aIdx) => (
                                <div
                                    key={aIdx}
                                    className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-3"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <input
                                            type="text"
                                            value={item.title}
                                            onChange={(e) =>
                                                updateArsenalItem(aIdx, 'title', e.target.value)
                                            }
                                            placeholder="عنوان القالب أو الملف (مثال: System Prompt للمحلل المالي)"
                                            className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                        />
                                        <select
                                            value={item.type}
                                            onChange={(e) =>
                                                updateArsenalItem(aIdx, 'type', e.target.value)
                                            }
                                            className="px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-300"
                                        >
                                            <option value="code">Code / Script</option>
                                            <option value="prompt">AI Prompt</option>
                                            <option value="config">JSON / Config</option>
                                            <option value="checklist">Checklist</option>
                                        </select>
                                        <button
                                            type="button"
                                            onClick={() => removeArsenalItem(aIdx)}
                                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <textarea
                                        rows={5}
                                        dir="ltr"
                                        value={item.code}
                                        onChange={(e) =>
                                            updateArsenalItem(aIdx, 'code', e.target.value)
                                        }
                                        placeholder="// الصق الكود أو البرومبت الجاهز هنا..."
                                        className="w-full px-4 py-3 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-cyan-500"
                                    />
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ========================================================== */}
                {/* القسم الخاص بـ: الكورس التطبيقي المتدرج (XERIV Decks)       */}
                {/* ========================================================== */}
                {contentMode === 'deck' && (
                    <section className="bg-[#0B1120] border border-purple-500/30 rounded-3xl p-6 sm:p-8 space-y-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <Layers className="w-5 h-5 text-purple-400" />
                                <h2 className="text-lg font-black text-white">
                                    بناء منهج الكورس التطبيقي المتدرج (Zero-to-Hero Modules)
                                </h2>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-bold">
                                إجمالي الوحدات: {modules.length}
                            </span>
                        </div>

                        {/* إعدادات الكورس التطبيقي */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    الكلمة المفتاحية (Trigger Keyword)
                                </label>
                                <input
                                    type="text"
                                    dir="ltr"
                                    value={triggerKeyword}
                                    onChange={(e) => setTriggerKeyword(e.target.value)}
                                    placeholder="AGENT-OS"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm font-mono text-purple-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    نمط المسار التعليمي
                                </label>
                                <select
                                    value={courseMode}
                                    onChange={(e) => setCourseMode(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                >
                                    <option value="build_track">
                                        مسار بناء عملي (Build Track)
                                    </option>
                                    <option value="audit_playbook">
                                        دليل تشخيص وتدقيق (Audit Playbook)
                                    </option>
                                    <option value="growth_engine">
                                        منظومة نمو وأتمتة (Growth Engine)
                                    </option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    الاستراتيجية التعليمية
                                </label>
                                <select
                                    value={strategyType}
                                    onChange={(e) => setStrategyType(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                >
                                    <option value="zero_to_hero">
                                        من الصفر إلى الاحتراف (Zero to Hero)
                                    </option>
                                    <option value="blueprint_system">
                                        مخطط هندسي متكامل (Blueprint System)
                                    </option>
                                    <option value="custom">مسار مخصص (Custom)</option>
                                </select>
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    النتيجة النهائية للمتدرب (Target Outcome)
                                </label>
                                <input
                                    type="text"
                                    value={deckTargetOutcome}
                                    onChange={(e) => setDeckTargetOutcome(e.target.value)}
                                    placeholder="ماذا سيمتلك المتدرب أو ينجز بنهاية الوحدة الأخيرة؟"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* الوحدات التعليمية المتدرجة */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-purple-300 text-base">
                                    وحدات الكورس التطبيقي
                                </h3>
                                <button
                                    type="button"
                                    onClick={addModule}
                                    className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة وحدة جديدة</span>
                                </button>
                            </div>

                            {modules.map((mod, mIdx) => {
                                const isExpanded = Boolean(expandedModules[mIdx]);
                                return (
                                    <div
                                        key={mIdx}
                                        className="rounded-2xl bg-[#060913] border border-slate-800 overflow-hidden"
                                    >
                                        {/* رأس الوحدة القابل للطي */}
                                        <div
                                            onClick={() => toggleModuleExpand(mIdx)}
                                            className="p-4 sm:p-5 bg-slate-900/50 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-900/80 transition"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 font-black text-xs flex items-center justify-center">
                                                    {mIdx + 1}
                                                </span>
                                                <div>
                                                    <h4 className="font-bold text-white text-sm sm:text-base">
                                                        {mod.title || `الوحدة التعليمية #${mIdx + 1}`}
                                                    </h4>
                                                    {mod.goal && (
                                                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                                                            {mod.goal}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div
                                                className="flex items-center gap-2"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {modules.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeModule(mIdx)}
                                                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                                        title="حذف الوحدة"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleModuleExpand(mIdx)}
                                                    className="p-2 text-slate-400 hover:text-white"
                                                >
                                                    {isExpanded ? (
                                                        <ChevronUp className="w-5 h-5" />
                                                    ) : (
                                                        <ChevronDown className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* تفاصيل الوحدة */}
                                        {isExpanded && (
                                            <div className="p-5 sm:p-6 space-y-5 border-t border-slate-800/80">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="md:col-span-2">
                                                        <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                            عنوان الوحدة *
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={mod.title}
                                                            onChange={(e) =>
                                                                updateModuleField(
                                                                    mIdx,
                                                                    'title',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="مثال: بناء نواة التوجيه الذكي (Model Router) ومعالجة الأخطاء"
                                                            className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1.5">
                                                            <Target className="w-3.5 h-3.5 text-cyan-400" />
                                                            <span>هدف الوحدة (Goal)</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={mod.goal}
                                                            onChange={(e) =>
                                                                updateModuleField(
                                                                    mIdx,
                                                                    'goal',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1.5">
                                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                                            <span>المخرج العملي للوحدة</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={mod.deliverableSummary}
                                                            onChange={(e) =>
                                                                updateModuleField(
                                                                    mIdx,
                                                                    'deliverableSummary',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-emerald-300"
                                                        />
                                                    </div>
                                                </div>

                                                {/* مفهوم Zero-to-Hero */}
                                                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 space-y-3">
                                                    <h5 className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                                                        <Lightbulb className="w-4 h-4" />
                                                        <span>
                                                            الشرح التأسيسي من الصفر (Zero-to-Hero Concept)
                                                        </span>
                                                    </h5>
                                                    <textarea
                                                        rows={3}
                                                        value={
                                                            mod.zeroToHeroConcept
                                                                ?.simpleExplanation || ''
                                                        }
                                                        onChange={(e) =>
                                                            updateModuleNested(
                                                                mIdx,
                                                                'zeroToHeroConcept',
                                                                'simpleExplanation',
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="اشرح المفهوم بوضوح هندسي دون افتراض خبرة مسبقة..."
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={
                                                            mod.zeroToHeroConcept
                                                                ?.realWorldAnalogy || ''
                                                        }
                                                        onChange={(e) =>
                                                            updateModuleNested(
                                                                mIdx,
                                                                'zeroToHeroConcept',
                                                                'realWorldAnalogy',
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="تشبيه واقعي عملي لتقريب الفكرة (Real-World Analogy)..."
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-cyan-200"
                                                    />
                                                </div>

                                                {/* خطوات التنفيذ العملي */}
                                                <div className="space-y-2.5">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-black text-slate-300 flex items-center gap-1.5">
                                                            <Wrench className="w-3.5 h-3.5 text-purple-400" />
                                                            <span>
                                                                خطوات التنفيذ العملي (Step-by-Step)
                                                            </span>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => addModuleStep(mIdx)}
                                                            className="text-xs text-purple-300 hover:underline flex items-center gap-1"
                                                        >
                                                            <Plus className="w-3.5 h-3.5" />
                                                            <span>إضافة خطوة</span>
                                                        </button>
                                                    </div>

                                                    {mod.stepByStepExecution.map((step, sIdx) => (
                                                        <div
                                                            key={sIdx}
                                                            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                                                        >
                                                            <input
                                                                type="text"
                                                                value={step.title}
                                                                onChange={(e) =>
                                                                    updateModuleStep(
                                                                        mIdx,
                                                                        sIdx,
                                                                        'title',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="عنوان الخطوة"
                                                                className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs font-bold text-purple-300"
                                                            />
                                                            <input
                                                                type="text"
                                                                value={step.instruction}
                                                                onChange={(e) =>
                                                                    updateModuleStep(
                                                                        mIdx,
                                                                        sIdx,
                                                                        'instruction',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="التعليمات التنفيذية الدقيقة..."
                                                                className="sm:col-span-7 px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
                                                            />
                                                            <div className="sm:col-span-1 flex justify-end">
                                                                {mod.stepByStepExecution.length >
                                                                    1 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            removeModuleStep(
                                                                                mIdx,
                                                                                sIdx
                                                                            )
                                                                        }
                                                                        className="p-2 text-slate-500 hover:text-rose-400"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* الأصل العملي الجاهز للنسخ */}
                                                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                                                    <h5 className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                                                        <Code className="w-4 h-4" />
                                                        <span>
                                                            الأصل العملي / القالب الجاهز (Practical Asset)
                                                        </span>
                                                    </h5>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <input
                                                            type="text"
                                                            value={mod.practicalAsset?.title || ''}
                                                            onChange={(e) =>
                                                                updateModuleNested(
                                                                    mIdx,
                                                                    'practicalAsset',
                                                                    'title',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="عنوان القالب أو الكود"
                                                            className="px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs text-white"
                                                        />
                                                        <input
                                                            type="text"
                                                            dir="ltr"
                                                            value={
                                                                mod.practicalAsset?.filename || ''
                                                            }
                                                            onChange={(e) =>
                                                                updateModuleNested(
                                                                    mIdx,
                                                                    'practicalAsset',
                                                                    'filename',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="agent-config.json"
                                                            className="px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs font-mono text-emerald-300"
                                                        />
                                                    </div>
                                                    <textarea
                                                        rows={4}
                                                        dir="ltr"
                                                        value={mod.practicalAsset?.content || ''}
                                                        onChange={(e) =>
                                                            updateModuleNested(
                                                                mIdx,
                                                                'practicalAsset',
                                                                'content',
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="// الصق الكود أو القالب أو البرومبت الجاهز للتطبيق..."
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300"
                                                    />
                                                </div>

                                                {/* الخطأ الشائع والحل الاحترافي */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-xs font-bold text-rose-300 mb-1">
                                                            الخطأ الشائع (Common Pitfall)
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={
                                                                mod.masteryPitfall?.commonMistake ||
                                                                ''
                                                            }
                                                            onChange={(e) =>
                                                                updateModuleNested(
                                                                    mIdx,
                                                                    'masteryPitfall',
                                                                    'commonMistake',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-rose-500/20 text-xs text-slate-200"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-emerald-300 mb-1">
                                                            الحل الهندسي الاحترافي (Pro Solution)
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={
                                                                mod.masteryPitfall?.proSolution ||
                                                                ''
                                                            }
                                                            onChange={(e) =>
                                                                updateModuleNested(
                                                                    mIdx,
                                                                    'masteryPitfall',
                                                                    'proSolution',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-emerald-500/20 text-xs text-slate-200"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* الشرائح البصرية المرافقة: رفع مباشر من الجهاز + روابط */}
                        <div className="pt-4 border-t border-slate-800 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <label className="flex items-center gap-2 text-xs font-black text-purple-300">
                                    <ImageIcon className="w-4 h-4 text-purple-400" />
                                    <span>
                                        الشرائح البصرية المرافقة ({deckImages.length} شريحة)
                                    </span>
                                </label>

                                <input
                                    ref={slidesFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleSlideFilesChange}
                                    className="hidden"
                                />

                                <button
                                    type="button"
                                    disabled={uploadingSlides}
                                    onClick={() => slidesFileInputRef.current?.click()}
                                    className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-2 transition disabled:opacity-50"
                                >
                                    {uploadingSlides ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Upload className="w-4 h-4" />
                                    )}
                                    <span>
                                        {uploadingSlides
                                            ? 'جاري رفع الشرائح...'
                                            : 'رفع صور الشرائح من الجهاز (متعدد)'}
                                    </span>
                                </button>
                            </div>

                            <div className="flex gap-2">
                                <input
                                    type="url"
                                    dir="ltr"
                                    value={newImageUrl}
                                    onChange={(e) => setNewImageUrl(e.target.value)}
                                    placeholder="أو أضف رابط شريحة مباشر: https://..."
                                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200"
                                />
                                <button
                                    type="button"
                                    onClick={addDeckImage}
                                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
                                >
                                    إضافة رابط
                                </button>
                            </div>

                            {deckImages.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5 pt-2">
                                    {deckImages.map((imgUrl, iIdx) => {
                                        const isCover = coverImage === imgUrl;
                                        return (
                                            <div
                                                key={iIdx}
                                                className={`relative group aspect-[4/5] rounded-2xl overflow-hidden border bg-slate-950 ${
                                                    isCover
                                                        ? 'border-amber-400 ring-2 ring-amber-400/30'
                                                        : 'border-slate-700'
                                                }`}
                                            >
                                                <img
                                                    src={resolveMediaUrl(imgUrl)}
                                                    alt={`slide-${iIdx + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 text-[10px] font-mono font-bold text-slate-200">
                                                    #{iIdx + 1}
                                                </span>
                                                {isCover && (
                                                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black">
                                                        الغلاف
                                                    </span>
                                                )}

                                                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent opacity-0 group-hover:opacity-100 transition flex items-center justify-between gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setCoverImage(imgUrl)}
                                                        className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[10px] font-black flex items-center gap-1 transition"
                                                        title="تعيين كغلاف رئيسي"
                                                    >
                                                        <Star className="w-3 h-3" />
                                                        <span>غلاف</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDeckImage(iIdx)}
                                                        className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition"
                                                        title="حذف الشريحة"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ========================================================== */}
                {/* الأقسام التحريرية (تظهر للمقالات وكراش كورسات Forge)       */}
                {/* ========================================================== */}
                {contentMode !== 'deck' && (
                    <section className="bg-[#0B1120] border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <BookOpen className="w-5 h-5 text-cyan-400" />
                                <h2 className="text-lg font-black text-white">
                                    {contentMode === 'crash_course'
                                        ? 'الأقسام المرجعية والشرح المعمق (اختياري)'
                                        : 'أقسام ومحتوى المقال الهندسي'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={addSection}
                                className="px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إضافة قسم جديد</span>
                            </button>
                        </div>

                        {sections.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">
                                لا توجد أقسام نصية إضافية حالياً. يمكنك الاكتفاء بمراحل الكراش كورس
                                أعلاه أو إضافة قسم مرجعي.
                            </p>
                        ) : (
                            <div className="space-y-6">
                                {sections.map((sec, idx) => (
                                    <div
                                        key={idx}
                                        className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-4"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs font-black">
                                                القسم #{idx + 1}
                                            </span>
                                            {(contentMode === 'crash_course' ||
                                                sections.length > 1) && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSection(idx)}
                                                    className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                عنوان القسم
                                            </label>
                                            <input
                                                type="text"
                                                value={sec.heading}
                                                onChange={(e) =>
                                                    updateSection(idx, 'heading', e.target.value)
                                                }
                                                placeholder="مثال: البنية المعمارية لطبقة المعالجة"
                                                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                المحتوى التفصيلي
                                            </label>
                                            <textarea
                                                rows={5}
                                                value={sec.body}
                                                onChange={(e) =>
                                                    updateSection(idx, 'body', e.target.value)
                                                }
                                                placeholder="اكتب التحليل الهندسي والشرح العملي هنا..."
                                                className="w-full px-4 py-3 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-slate-200 leading-relaxed"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                مقتطف برمجي (Code Snippet — اختياري)
                                            </label>
                                            <textarea
                                                rows={4}
                                                dir="ltr"
                                                value={sec.codeSnippet}
                                                onChange={(e) =>
                                                    updateSection(
                                                        idx,
                                                        'codeSnippet',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="// Optional code block..."
                                                className="w-full px-4 py-3 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-cyan-300"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                خلاصة هندسية بارزة (Callout — اختياري)
                                            </label>
                                            <input
                                                type="text"
                                                value={sec.callout}
                                                onChange={(e) =>
                                                    updateSection(idx, 'callout', e.target.value)
                                                }
                                                placeholder="قاعدة ذهبية أو تنبيه معماري مهم..."
                                                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-amber-300"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* نافذة استيراد / تصدير JSON */}
            {showJsonModal && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <h3 className="font-black text-white text-base flex items-center gap-2">
                                <FileCode className="w-5 h-5 text-purple-400" />
                                <span>استيراد أو تصدير هيكل JSON (AutoFactory Bridge)</span>
                            </h3>
                            <button
                                type="button"
                                onClick={handleCopyJson}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
                            >
                                {copiedJson ? (
                                    <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span className="text-emerald-400">تم النسخ</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>نسخ JSON</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <textarea
                            rows={14}
                            dir="ltr"
                            value={jsonInput}
                            onChange={(e) => setJsonInput(e.target.value)}
                            className="w-full p-4 rounded-2xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-purple-500"
                        />

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowJsonModal(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                            >
                                إغلاق
                            </button>
                            <button
                                type="button"
                                onClick={handleApplyJson}
                                className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-1.5"
                            >
                                <Upload className="w-4 h-4" />
                                <span>تطبيق JSON على المحرر</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}