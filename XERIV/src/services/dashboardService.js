import axios from 'axios';

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export const MEDIA_BASE = RAW_API.replace(/\/api\/?$/, '');
export const API_URL = `${MEDIA_BASE}/api`;

const TOKEN_STORAGE_KEYS = ['xeriv_token', 'token', 'authToken', 'jwt'];

const normalizeToken = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  let value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      value = JSON.parse(value);
    } catch {
      return '';
    }
  }
  return value.replace(/^Bearer\s+/i, '').trim();
};

const resolveAuthToken = () => {
  const defaultHeader = axios.defaults.headers.common?.Authorization;
  if (defaultHeader) return normalizeToken(String(defaultHeader));

  try {
    for (const key of TOKEN_STORAGE_KEYS) {
      const token = normalizeToken(window.localStorage.getItem(key));
      if (token) return token;
    }
  } catch {
    return '';
  }
  return '';
};

const buildConfig = ({ signal, params, attachToken = true } = {}) => {
  const config = {};
  if (signal) config.signal = signal;
  if (params) config.params = params;

  if (attachToken) {
    const token = resolveAuthToken();
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` };
    }
  }

  return config;
};

export const isRequestCanceled = (err) =>
  axios.isCancel(err) || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError';

export const extractApiError = (err, fallback = 'حدث خطأ غير متوقع أثناء الاتصال بالخادم.') => {
  const status = err?.response?.status;
  if (status === 401) {
    return (
      err?.response?.data?.error ||
      'انتهت جلسة الدخول أو التوكن غير مرفق. يرجى إعادة تسجيل الدخول.'
    );
  }
  if (status === 403) {
    return err?.response?.data?.error || 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.';
  }
  if (status === 404) {
    return err?.response?.data?.error || 'المسار المطلوب غير مفعّل على الخادم بعد.';
  }
  if (status === 413) {
    return 'حجم الملف يتجاوز الحد المسموح به (3 ميجابايت كحد أقصى).';
  }
  if (!err?.response) {
    return 'تعذر الوصول إلى الخادم. تأكد من تشغيل الباك إند على المنفذ الصحيح.';
  }
  return err?.response?.data?.error || fallback;
};

export const createDashboardService = (
  client = axios,
  { attachToken = client === axios } = {}
) => ({
  async fetchOverview(signal) {
    const res = await client.get(
      `${API_URL}/dashboard/overview`,
      buildConfig({ signal, attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر تحميل البيانات.');
    return res.data;
  },

  async fetchLicenses(params = {}, signal) {
    const res = await client.get(
      `${API_URL}/dashboard/licenses`,
      buildConfig({ signal, params, attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر جلب التراخيص.');
    return res.data;
  },

  async fetchPulseArticles(signal) {
    const res = await axios.get(`${API_URL}/articles/latest`, {
      signal,
      params: { contentType: 'article' },
    });
    return Array.isArray(res?.data?.data) ? res.data.data : [];
  },

  async fetchSystems(signal) {
    const res = await axios.get(`${API_URL}/systems`, { signal });
    return Array.isArray(res?.data?.data) ? res.data.data : [];
  },

  async fetchSavedArticles(signal) {
    const res = await client.get(
      `${API_URL}/dashboard/saved-articles`,
      buildConfig({ signal, attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر جلب المحفوظات.');
    return res.data;
  },

  async toggleSavedArticle(articleId) {
    const res = await client.post(
      `${API_URL}/dashboard/saved-articles/${encodeURIComponent(articleId)}/toggle`,
      {},
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر تحديث المحفوظات.');
    return res.data;
  },

  // === الخطوة 3: مركز Pulse وحالة القراءة ===
  async fetchReading(signal) {
    const res = await client.get(
      `${API_URL}/dashboard/reading`,
      buildConfig({ signal, attachToken })
    );
    if (!res?.data?.success) {
      throw new Error(res?.data?.error || 'تعذر جلب أرشيف Pulse وحالة القراءة.');
    }
    return res.data;
  },

  async syncReadArticles(articleIds = []) {
    const res = await client.post(
      `${API_URL}/dashboard/read-articles/sync`,
      { articleIds },
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر مزامنة سجل القراءة.');
    return res.data;
  },

  async toggleReadArticle(articleId, read) {
    const payload = typeof read === 'boolean' ? { read } : {};
    const res = await client.post(
      `${API_URL}/dashboard/read-articles/${encodeURIComponent(articleId)}/toggle`,
      payload,
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر تحديث حالة القراءة.');
    return res.data;
  },

  // === الخطوة 3: مركز التعلّم الموحد (Forge & Decks) والتقدّم الفعلي ===
  async fetchAcademy(signal) {
    const res = await client.get(
      `${API_URL}/dashboard/academy`,
      buildConfig({ signal, attachToken })
    );
    if (!res?.data?.success) {
      throw new Error(res?.data?.error || 'تعذر جلب بيانات التعلّم والتقدّم.');
    }
    return res.data;
  },

  async syncCourseProgress(items = []) {
    const res = await client.post(
      `${API_URL}/dashboard/progress/sync`,
      { items },
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر مزامنة تقدّم الكورسات.');
    return res.data;
  },

  async saveCourseProgress(itemId, completedModules = [], totalModules) {
    const payload = {
      completedModules: Array.isArray(completedModules) ? completedModules : [],
      ...(Number.isInteger(totalModules) && totalModules > 0 ? { totalModules } : {}),
    };
    const res = await client.post(
      `${API_URL}/dashboard/progress/${encodeURIComponent(itemId)}`,
      payload,
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر حفظ تقدّم الوحدات.');
    return res.data;
  },

  // === الخطوة 5: إعدادات الحساب والأمان ===
  async fetchAccount(signal) {
    const res = await client.get(
      `${API_URL}/dashboard/account`,
      buildConfig({ signal, attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر جلب إعدادات الحساب.');
    return res.data;
  },

  async updateProfile(payload = {}) {
    const res = await client.patch(
      `${API_URL}/dashboard/account/profile`,
      payload,
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر تحديث الملف الشخصي.');
    return res.data;
  },

  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await client.post(
      `${API_URL}/dashboard/account/avatar`,
      formData,
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر رفع الصورة الشخصية.');
    return res.data;
  },

  async deleteAvatar() {
    const res = await client.delete(
      `${API_URL}/dashboard/account/avatar`,
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر إزالة الصورة الشخصية.');
    return res.data;
  },

  async changePassword({ currentPassword, newPassword, confirmPassword }) {
    const res = await client.post(
      `${API_URL}/dashboard/account/password/change`,
      { currentPassword, newPassword, confirmPassword },
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر تغيير كلمة المرور.');
    return res.data;
  },

  async setPassword({ newPassword, confirmPassword }) {
    const res = await client.post(
      `${API_URL}/dashboard/account/password/set`,
      { newPassword, confirmPassword },
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر إنشاء كلمة المرور.');
    return res.data;
  },

  async revokeOtherSessions() {
    const res = await client.post(
      `${API_URL}/dashboard/account/sessions/revoke-others`,
      {},
      buildConfig({ attachToken })
    );
    if (!res?.data?.success) throw new Error(res?.data?.error || 'تعذر إنهاء الجلسات الأخرى.');
    return res.data;
  },
});

export const dashboardService = createDashboardService(axios, { attachToken: true });