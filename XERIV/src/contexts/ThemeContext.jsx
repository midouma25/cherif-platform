import React, { createContext, useContext, useState, useEffect } from 'react';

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
        canDecrease: fontScale > FONT_SCALES[0]
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);