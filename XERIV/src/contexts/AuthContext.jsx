import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_URL = `${RAW_API.replace(/\/api\/?$/, '')}/api`;
const TOKEN_KEY = 'xeriv_token';

const isValidJwtFormat = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token');
    if (isValidJwtFormat(saved)) {
      localStorage.setItem(TOKEN_KEY, saved);
      return saved;
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('token');
    return null;
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const skipNextVerify = useRef(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const authAxios = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });

    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status;
        const msg = error.response?.data?.error || '';
        if (status === 401 || (status === 403 && msg.includes('تعليق'))) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [token, logout]);

  useEffect(() => {
    if (skipNextVerify.current) {
      skipNextVerify.current = false;
      return;
    }

    const verifySession = async () => {
      if (!token || !isValidJwtFormat(token)) {
        logout();
        return;
      }

      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data?.success && res.data?.user?.role) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifySession();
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

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
      skipNextVerify.current = true;
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setLoading(false);
      return res.data.user;
    }
    throw new Error('استجابة مصادقة غير صالحة من السيرفر.');
  };

  const register = async (fullName, email, password) => {
    const res = await axios.post(`${API_URL}/auth/register`, { fullName, email, password });
    if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
      skipNextVerify.current = true;
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setLoading(false);
      return res.data.user;
    }
    throw new Error('استجابة تسجيل غير صالحة من السيرفر.');
  };

  const loginWithGoogle = async (credential) => {
    const res = await axios.post(`${API_URL}/auth/google`, { credential });
    if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
      skipNextVerify.current = true;
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setLoading(false);
      return res.data.user;
    }
    throw new Error(res.data?.error || 'استجابة مصادقة Google غير صالحة من السيرفر.');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, loginWithGoogle, logout, authAxios }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);