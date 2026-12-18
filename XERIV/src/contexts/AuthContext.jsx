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

const AuthContext = createContext();

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_URL = `${RAW_API.replace(/\/api\/?$/, '')}/api`;
const TOKEN_KEY = 'xeriv_token';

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

const isValidJwtFormat = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (base64.length % 4)) % 4;
    if (padLength > 0) base64 += '='.repeat(padLength);
    const payload = JSON.parse(atob(base64));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

const isAuthSuspensionError = (error) => {
  const status = error?.response?.status;
  const code = String(error?.response?.data?.code || '');
  const msg = String(error?.response?.data?.error || '');

  if (status === 401) return true;
  if (code === 'SESSION_REVOKED' || code === 'ACCOUNT_SUSPENDED' || code === 'ACCOUNT_NOT_FOUND') {
    return true;
  }
  return status === 403 && msg.includes('تعليق');
};

const extractRequestToken = (config) => {
  const raw = config?.headers?.Authorization || config?.headers?.authorization || '';
  if (!raw) return '';
  return String(raw).replace(/^Bearer\s+/i, '').trim();
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const saved = safeGetStorage(TOKEN_KEY) || safeGetStorage('token');
    if (isValidJwtFormat(saved)) {
      safeSetStorage(TOKEN_KEY, saved);
      return saved;
    }
    safeRemoveStorage(TOKEN_KEY);
    safeRemoveStorage('token');
    return null;
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [sessionNotice, setSessionNotice] = useState('');
  const skipNextVerify = useRef(false);
  const tokenRef = useRef(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  const logout = useCallback((notice = '') => {
    tokenRef.current = null;
    safeRemoveStorage(TOKEN_KEY);
    safeRemoveStorage('token');
    setToken(null);
    setUser(null);
    setLoading(false);
    setSessionNotice(typeof notice === 'string' ? notice : '');
  }, []);

  const patchUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const resolved = typeof updates === 'function' ? updates(prev) : updates;
      if (!resolved || typeof resolved !== 'object') return prev;
      return { ...prev, ...resolved };
    });
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken !== tokenRef.current) {
      skipNextVerify.current = true;
    }
    tokenRef.current = nextToken;
    safeSetStorage(TOKEN_KEY, nextToken);
    setSessionNotice('');
    setToken(nextToken);
    setUser(nextUser);
    setLoading(false);
    return nextUser;
  }, []);

  // تحديث التوكن الجديد (بعد تغيير/إنشاء كلمة المرور أو إنهاء الجلسات الأخرى) دون إعادة تحميل الواجهة
  const updateSession = useCallback((nextToken, userUpdates) => {
    if (!isValidJwtFormat(nextToken)) return false;

    if (nextToken !== tokenRef.current) {
      skipNextVerify.current = true;
    }
    tokenRef.current = nextToken;
    safeSetStorage(TOKEN_KEY, nextToken);
    setSessionNotice('');
    setToken(nextToken);

    if (userUpdates && typeof userUpdates === 'object') {
      setUser((prev) => {
        if (prev) return { ...prev, ...userUpdates };
        if (userUpdates.role && userUpdates.email) return userUpdates;
        return prev;
      });
    }

    setLoading(false);
    return true;
  }, []);

  // مرجع authAxios ثابت عبر tokenRef حتى لا يُعاد تحميل اللوحة عند تدوير التوكن
  const authAxios = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });

    instance.interceptors.request.use((config) => {
      const currentToken = tokenRef.current;
      if (currentToken) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${currentToken}`;
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        const reqToken = extractRequestToken(error?.config);
        const currentToken = tokenRef.current;

        // تجاهل خطأ 401 القادم من طلب قديم أُرسل قبل تدوير التوكن
        if (reqToken && currentToken && reqToken !== currentToken) {
          return Promise.reject(error);
        }

        if (isAuthSuspensionError(error)) {
          const reason = error?.response?.data?.error || '';
          logout(reason);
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
      const res = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (res.data?.success && res.data?.user?.role) {
        setUser(res.data.user);
        return res.data.user;
      }
      logout();
      return null;
    } catch (err) {
      if (tokenRef.current === currentToken && isAuthSuspensionError(err)) {
        logout(err?.response?.data?.error || '');
      }
      return null;
    }
  }, [logout]);

  useEffect(() => {
    if (skipNextVerify.current) {
      skipNextVerify.current = false;
      return undefined;
    }

    let ignore = false;

    const verifySession = async () => {
      if (!token || !isValidJwtFormat(token)) {
        logout();
        return;
      }

      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (ignore) return;

        if (res.data?.success && res.data?.user?.role) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch (err) {
        if (!ignore && isAuthSuspensionError(err)) {
          logout(err?.response?.data?.error || '');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    verifySession();

    return () => {
      ignore = true;
    };
  }, [token, logout]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key !== TOKEN_KEY && e.key !== 'token') return;
      if (!e.newValue) {
        tokenRef.current = null;
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }
      if (e.key === TOKEN_KEY && isValidJwtFormat(e.newValue) && e.newValue !== tokenRef.current) {
        skipNextVerify.current = true;
        tokenRef.current = e.newValue;
        setToken(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error('استجابة مصادقة غير صالحة من السيرفر.');
    },
    [persistSession]
  );

  const register = useCallback(
    async (fullName, email, password) => {
      const res = await axios.post(`${API_URL}/auth/register`, { fullName, email, password });
      if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error('استجابة تسجيل غير صالحة من السيرفر.');
    },
    [persistSession]
  );

  const loginWithGoogle = useCallback(
    async (credential) => {
      const res = await axios.post(`${API_URL}/auth/google`, { credential });
      if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
        return persistSession(res.data.token, res.data.user);
      }
      throw new Error(res.data?.error || 'استجابة مصادقة Google غير صالحة من السيرفر.');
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

export const useAuth = () => useContext(AuthContext);