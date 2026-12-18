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
  const msg = String(error?.response?.data?.error || '');
  return status === 401 || (status === 403 && msg.includes('تعليق'));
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
  const skipNextVerify = useRef(false);

  const logout = useCallback(() => {
    safeRemoveStorage(TOKEN_KEY);
    safeRemoveStorage('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const patchUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const resolved = typeof updates === 'function' ? updates(prev) : updates;
      if (!resolved || typeof resolved !== 'object') return prev;
      return { ...prev, ...resolved };
    });
  }, []);

  const authAxios = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });

    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (isAuthSuspensionError(error)) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [token, logout]);

  const refreshUser = useCallback(async () => {
    if (!token || !isValidJwtFormat(token)) {
      logout();
      return null;
    }

    try {
      const res = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.success && res.data?.user?.role) {
        setUser(res.data.user);
        return res.data.user;
      }
      logout();
      return null;
    } catch (err) {
      if (isAuthSuspensionError(err)) {
        logout();
      }
      return null;
    }
  }, [token, logout]);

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
      } catch {
        if (!ignore) logout();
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
      if ((e.key === TOKEN_KEY || e.key === 'token') && !e.newValue) {
        setToken(null);
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    skipNextVerify.current = true;
    safeSetStorage(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setLoading(false);
    return nextUser;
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
      login,
      register,
      loginWithGoogle,
      logout,
      authAxios,
      patchUser,
      refreshUser,
    }),
    [user, token, loading, login, register, loginWithGoogle, logout, authAxios, patchUser, refreshUser]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);