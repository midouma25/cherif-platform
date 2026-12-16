import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const ThemeContext = createContext();

const FONT_SCALES = [90, 100, 110, 120, 125];

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('xeriv_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [fontScale, setFontScale] = useState(() => {
    const saved = Number(localStorage.getItem('xeriv_font_scale'));
    return FONT_SCALES.includes(saved) ? saved : 100;
  });

  // حالة زر الصعود للأعلى ونسبة التمرير على مستوى التطبيق بالكامل
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const activeScrollTargetRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const isLight = theme === 'light';

    root.classList.toggle('light-theme', isLight);
    root.classList.toggle('dark', !isLight);
    root.setAttribute('data-theme', theme);
    localStorage.setItem('xeriv_theme', theme);

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isLight ? '#f8fafc' : '#030712');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    localStorage.setItem('xeriv_font_scale', String(fontScale));
  }, [fontScale]);

  // مراقب التمرير الشامل لجميع الصفحات والحاويات (60fps)
  useEffect(() => {
    let ticking = false;

    const updateScrollMetrics = (eventTarget) => {
      const winScroll = window.scrollY || document.documentElement.scrollTop || 0;
      const targetEl =
        eventTarget && eventTarget !== document && eventTarget !== window
          ? eventTarget
          : null;

      if (targetEl && typeof targetEl.scrollTop === 'number' && targetEl.scrollTop > 0) {
        activeScrollTargetRef.current = targetEl;
      } else if (winScroll > 0) {
        activeScrollTargetRef.current = window;
      }

      const activeEl = activeScrollTargetRef.current;
      const isCustomContainer = activeEl && activeEl !== window;

      const currentScroll = isCustomContainer ? activeEl.scrollTop : winScroll;
      const maxScroll = isCustomContainer
        ? activeEl.scrollHeight - activeEl.clientHeight
        : document.documentElement.scrollHeight - document.documentElement.clientHeight;

      const progress =
        maxScroll > 0 ? Math.min(100, Math.max(0, (currentScroll / maxScroll) * 100)) : 0;

      setShowScrollTop(currentScroll > 220);
      setScrollProgress(progress);
      ticking = false;
    };

    const onScroll = (e) => {
      const target = e?.target;
      if (!ticking) {
        window.requestAnimationFrame(() => updateScrollMetrics(target));
        ticking = true;
      }
    };

    updateScrollMetrics(window);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

    if (
      activeScrollTargetRef.current &&
      activeScrollTargetRef.current !== window &&
      typeof activeScrollTargetRef.current.scrollTo === 'function'
    ) {
      activeScrollTargetRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const increaseFontScale = () => {
    setFontScale((prev) => {
      const idx = FONT_SCALES.indexOf(prev);
      return idx < FONT_SCALES.length - 1 ? FONT_SCALES[idx + 1] : prev;
    });
  };

  const decreaseFontScale = () => {
    setFontScale((prev) => {
      const idx = FONT_SCALES.indexOf(prev);
      return idx > 0 ? FONT_SCALES[idx - 1] : prev;
    });
  };

  const resetFontScale = () => {
    setFontScale(100);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        fontScale,
        increaseFontScale,
        decreaseFontScale,
        resetFontScale,
        canIncrease: fontScale < FONT_SCALES[FONT_SCALES.length - 1],
        canDecrease: fontScale > FONT_SCALES[0],
        showScrollTop,
        scrollProgress,
        scrollToTop
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);