import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const TOKEN_KEY = 'xeriv_token';
const LEGACY_TOKEN_KEY = 'token';
const REQUEST_TIMEOUT_MS = 15000;
const ALLOWED_ROLES = new Set(['client', 'admin', 'superadmin']);
const AUTH_REVOCATION_CODES = new Set([
  'SESSION_REVOKED',
  'ACCOUNT_SUSPENDED',
  'ACCOUNT_NOT_FOUND',
]);

const normalizeApiBase = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return import.meta.env.PROD ? '/api' : 'http://localhost:5001/api';
  }
  const clean = trimmed
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '')
    .replace(/\/+$/, '');
  return `${clean}/api`;
};

const API_URL = normalizeApiBase(import.meta.env.VITE_API_URL);

const publicAxios = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
});

const safeGetStorage = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
};

const safeRemoveStorage = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
};

const decodeBase64Url = (segment) => {
  if (!segment || !/^[A-Za-z0-9\-_]+$/.test(segment)) {
    throw new Error('Invalid base64url segment');
  }
  let base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (base64.length % 4)) % 4;
  if (padLength > 0) base64 += '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder().decode(bytes);
  }
  return binary;
};

const isValidJwtFormat = (token) => {
  if (!token || typeof token !== 'string' || token !== token.trim()) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) return false;
  if (!parts.every((part) => /^[A-Za-z0-9\-_]+$/.test(part))) return false;

  try {
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return false;
    }
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return false;
    }
    return Date.now() < payload.exp * 1000;
  } catch {
    return false;
  }
};

const isValidSessionUser = (candidate) =>
  Boolean(
    candidate &&
      typeof candidate === 'object' &&
      !Array.isArray(candidate) &&
      typeof candidate.role === 'string' &&
      ALLOWED_ROLES.has(candidate.role)
  );

const isSameApiOrigin = (url, requestBaseUrl = API_URL) => {
  if (!url || typeof window === 'undefined') return true;
  const trimmed = String(url).trim();
  const rawBase = String(requestBaseUrl || API_URL).trim();
  if (/[\u0000-\u001f\\]/.test(trimmed) || /[\u0000-\u001f\\]/.test(rawBase)) {
    return false;
  }

  try {
    const resolvedBase = new URL(rawBase, window.location.origin);
    const apiOrigin = new URL(API_URL, window.location.origin).origin;
    if (resolvedBase.origin !== apiOrigin) return false;

    if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) && !trimmed.startsWith('//')) {
      return true;
    }
    return new URL(trimmed, resolvedBase).origin === apiOrigin;
  } catch {
    return false;
  }
};

const isAuthSuspensionError = (error) => {
  const status = error?.response?.status;
  if (status === 401) return true;
  const code = String(error?.response?.data?.code || '').trim().toUpperCase();
  return AUTH_REVOCATION_CODES.has(code);
};

const getErrorMessage = (error) => {
  const msg = error?.response?.data?.error;
  return typeof msg === 'string' ? msg : '';
};

const isCanceledRequest = (error) =>
  axios.isCancel(error) || error?.code === 'ERR_CANCELED';

const extractRequestToken = (config) => {
  const headers = config?.headers;
  if (!headers) return '';
  const raw =
    typeof headers.get === 'function'
      ? headers.get('Authorization') || headers.get('authorization')
      : headers.Authorization || headers.authorization;
  if (!raw) return '';
  return String(raw).replace(/^Bearer\s+/i, '').trim();
};

const readInitialToken = () => {
  const primary = safeGetStorage(TOKEN_KEY);
  if (primary !== null) {
    const cleanPrimary = primary.trim();
    if (isValidJwtFormat(cleanPrimary)) return cleanPrimary;
  }
  const legacy = safeGetStorage(LEGACY_TOKEN_KEY);
  if (legacy !== null) {
    const cleanLegacy = legacy.trim();
    if (isValidJwtFormat(cleanLegacy)) return cleanLegacy;
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(readInitialToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [sessionNotice, setSessionNotice] = useState('');
  const skipNextVerify = useRef(false);
  const tokenRef = useRef(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  // ترحيل المفتاح القديم 'token' وتنظيف أي قيم تالفة خارج مُهيّئ useState
  useEffect(() => {
    const primary = safeGetStorage(TOKEN_KEY);
    const legacy = safeGetStorage(LEGACY_TOKEN_KEY);

    if (primary !== null && isValidJwtFormat(primary.trim())) {
      const cleanPrimary = primary.trim();
      if (primary !== cleanPrimary) safeSetStorage(TOKEN_KEY, cleanPrimary);
      if (legacy !== null) safeRemoveStorage(LEGACY_TOKEN_KEY);
      return;
    }

    if (legacy !== null && isValidJwtFormat(legacy.trim())) {
      safeSetStorage(TOKEN_KEY, legacy.trim());
      safeRemoveStorage(LEGACY_TOKEN_KEY);
      return;
    }

    if (primary !== null) safeRemoveStorage(TOKEN_KEY);
    if (legacy !== null) safeRemoveStorage(LEGACY_TOKEN_KEY);
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  const logout = useCallback((notice = '') => {
    tokenRef.current = null;
    safeRemoveStorage(TOKEN_KEY);
    safeRemoveStorage(LEGACY_TOKEN_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
    setSessionNotice(typeof notice === 'string' ? notice : '');
  }, []);

  const patchUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const resolved = typeof updates === 'function' ? updates(prev) : updates;
      if (!resolved || typeof resolved !== 'object' || Array.isArray(resolved)) {
        return prev;
      }
      return { ...prev, ...resolved };
    });
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    const cleanToken = typeof nextToken === 'string' ? nextToken.trim() : '';
    if (!isValidJwtFormat(cleanToken) || !isValidSessionUser(nextUser)) {
      throw new Error('استجابة مصادقة غير صالحة من السيرفر.');
    }

    if (cleanToken !== tokenRef.current) {
      skipNextVerify.current = true;
    }
    tokenRef.current = cleanToken;
    safeSetStorage(TOKEN_KEY, cleanToken);
    safeRemoveStorage(LEGACY_TOKEN_KEY);
    setSessionNotice('');
    setToken(cleanToken);
    setUser(nextUser);
    setLoading(false);
    return nextUser;
  }, []);

  // تحديث التوكن الجديد (بعد تغيير/إنشاء كلمة المرور أو إنهاء الجلسات الأخرى) دون إعادة تحميل الواجهة
  const updateSession = useCallback((nextToken, userUpdates) => {
    const cleanToken = typeof nextToken === 'string' ? nextToken.trim() : '';
    if (!isValidJwtFormat(cleanToken)) return false;

    if (cleanToken !== tokenRef.current) {
      skipNextVerify.current = true;
    }
    tokenRef.current = cleanToken;
    safeSetStorage(TOKEN_KEY, cleanToken);
    safeRemoveStorage(LEGACY_TOKEN_KEY);
    setSessionNotice('');
    setToken(cleanToken);

    if (userUpdates && typeof userUpdates === 'object' && !Array.isArray(userUpdates)) {
      setUser((prev) => {
        if (prev) return { ...prev, ...userUpdates };
        if (isValidSessionUser(userUpdates) && userUpdates.email) return userUpdates;
        return prev;
      });
    }

    setLoading(false);
    return true;
  }, []);

  // مرجع authAxios ثابت عبر tokenRef حتى لا يُعاد تحميل اللوحة عند تدوير التوكن
  const authAxios = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
      timeout: REQUEST_TIMEOUT_MS,
    });

    instance.interceptors.request.use((config) => {
      const currentToken = tokenRef.current;
      if (currentToken && isSameApiOrigin(config?.url, config?.baseURL)) {
        if (config.headers && typeof config.headers.set === 'function') {
          config.headers.set('Authorization', `Bearer ${currentToken}`);
        } else {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${currentToken}`;
        }
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (isCanceledRequest(error)) {
          return Promise.reject(error);
        }

        const reqToken = extractRequestToken(error?.config);
        const currentToken = tokenRef.current;

        // تجاهل خطأ 401 القادم من طلب قديم أُرسل قبل تدوير التوكن
        if (reqToken && currentToken && reqToken !== currentToken) {
          return Promise.reject(error);
        }

        if (isAuthSuspensionError(error)) {
          logout(getErrorMessage(error));
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [logout]);

  const refreshUser = useCallback(async () => {
    const currentToken = tokenRef.current;
    if (!currentToken || !isValidJwtFormat(currentToken)) {
      logout();
      return null;
    }

    try {
      const res = await publicAxios.get('/auth/me', {
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (tokenRef.current !== currentToken) return null;

      if (res.data?.success && isValidSessionUser(res.data?.user)) {
        setUser(res.data.user);
        return res.data.user;
      }
      logout();
      return null;
    } catch (err) {
      if (
        !isCanceledRequest(err) &&
        tokenRef.current === currentToken &&
        isAuthSuspensionError(err)
      ) {
        logout(getErrorMessage(err));
      }
      return null;
    }
  }, [logout]);

  useEffect(() => {
    if (skipNextVerify.current) {
      skipNextVerify.current = false;
      return undefined;
    }

    if (!token) {
      setUser(null);
      setLoading(false);
      return undefined;
    }

    if (!isValidJwtFormat(token)) {
      logout();
      return undefined;
    }

    let ignore = false;
    const controller = new AbortController();

    const verifySession = async () => {
      setLoading(true);
      try {
        const res = await publicAxios.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (ignore || tokenRef.current !== token) return;

        if (res.data?.success && isValidSessionUser(res.data?.user)) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch (err) {
        if (ignore || isCanceledRequest(err) || tokenRef.current !== token) return;
        if (isAuthSuspensionError(err)) {
          logout(getErrorMessage(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    verifySession();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [token, logout]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === null) {
        tokenRef.current = null;
        setToken(null);
        setUser(null);
        setLoading(false);
        setSessionNotice('');
        return;
      }

      if (e.key !== TOKEN_KEY) return;

      if (!e.newValue) {
        tokenRef.current = null;
        setToken(null);
        setUser(null);
        setLoading(false);
        setSessionNotice('');
        return;
      }

      const nextToken = e.newValue.trim();
      if (!isValidJwtFormat(nextToken)) {
        safeRemoveStorage(TOKEN_KEY);
        tokenRef.current = null;
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      if (nextToken !== tokenRef.current) {
        // إعادة التحقق عبر /auth/me عند تغيّر التوكن من تبويب آخر
        skipNextVerify.current = false;
        tokenRef.current = nextToken;
        setSessionNotice('');
        setUser(null);
        setLoading(true);
        setToken(nextToken);
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await publicAxios.post('/auth/login', {
        email: String(email || '').trim(),
        password,
      });
      if (res.data?.success) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error('استجابة مصادقة غير صالحة من السيرفر.');
    },
    [persistSession]
  );

  const register = useCallback(
    async (fullName, email, password) => {
      const res = await publicAxios.post('/auth/register', {
        fullName: String(fullName || '').trim(),
        email: String(email || '').trim(),
        password,
      });
      if (res.data?.success) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error('استجابة تسجيل غير صالحة من السيرفر.');
    },
    [persistSession]
  );

  const loginWithGoogle = useCallback(
    async (credential) => {
      const res = await publicAxios.post('/auth/google', { credential });
      if (res.data?.success) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error(
        typeof res.data?.error === 'string'
          ? res.data.error
          : 'استجابة مصادقة Google غير صالحة من السيرفر.'
      );
    },
    [persistSession]
  );

  const contextValue = useMemo(
    () => ({
      user,
      token,
      loading,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      loginWithGoogle,
      logout,
      authAxios,
      patchUser,
      updateSession,
      refreshUser,
    }),
    [
      user,
      token,
      loading,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      loginWithGoogle,
      logout,
      authAxios,
      patchUser,
      updateSession,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('يجب استخدام useAuth داخل AuthProvider.');
  }
  return context;
};