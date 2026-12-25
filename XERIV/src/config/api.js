const RAW_API = String(import.meta.env.VITE_API_URL || '').trim();

const normalizeApiBase = (raw) => {
  if (!raw) {
    return import.meta.env.PROD ? '/api' : 'http://localhost:5001/api';
  }
  const clean = raw.replace(/\/+$/, '').replace(/\/api$/, '');
  return `${clean}/api`;
};

export const API_URL = normalizeApiBase(RAW_API);
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

export const isSafeClientUrl = (value, { allowRelative = true, allowEmpty = false } = {}) => {
  if (value === undefined || value === null || String(value).trim() === '') {
    return allowEmpty;
  }
  const raw = String(value).trim();
  if (/[\u0000-\u001F\u007F\\]/.test(raw)) return false;
  if (raw.startsWith('//')) return false;
  if (raw.startsWith('/')) return allowRelative;

  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};