import React from 'react';
import { Sun, Moon, Type, Plus, Minus, ArrowUp } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeAndFontButtons = () => {
  const {
    theme,
    toggleTheme,
    fontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
    canIncrease,
    canDecrease
  } = useTheme();

  const isLight = theme === 'light';

  return (
    <div className="flex items-center gap-2" dir="rtl">
      <button
        type="button"
        onClick={toggleTheme}
        title={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع المضيء'}
        aria-label="تبديل السمة"
        className={`inline-flex items-center gap-2 px-3.5 h-9 rounded-xl border text-xs font-black transition-all cursor-pointer ${
          isLight
            ? 'xeriv-preserve-dark bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-300 shadow-sm'
            : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-amber-400 hover:border-amber-400/50'
        }`}
      >
        {isLight ? (
          <>
            <Moon size={15} />
            <span>الوضع الليلي</span>
          </>
        ) : (
          <>
            <Sun size={15} />
            <span>الوضع المضيء</span>
          </>
        )}
      </button>

      <div className={`h-5 w-[1px] ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={increaseFontScale}
          disabled={!canIncrease}
          title="تكبير حجم الخط"
          aria-label="تكبير حجم الخط"
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-cyan-700'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-cyan-400'
          }`}
        >
          <Plus size={14} />
        </button>

        <button
          type="button"
          onClick={resetFontScale}
          title="إعادة حجم الخط إلى 100%"
          aria-label="إعادة ضبط حجم الخط"
          className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-slate-200'
          }`}
        >
          <Type size={13} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
          <span className="font-mono" dir="ltr">
            {fontScale}%
          </span>
        </button>

        <button
          type="button"
          onClick={decreaseFontScale}
          disabled={!canDecrease}
          title="تصغير حجم الخط"
          aria-label="تصغير حجم الخط"
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-cyan-700'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-cyan-400'
          }`}
        >
          <Minus size={14} />
        </button>
      </div>
    </div>
  );
};

const AccessibilityControls = () => {
  const {
    theme,
    showScrollTop = false,
    scrollProgress = 0,
    scrollToTop
  } = useTheme();

  const isLight = theme === 'light';
  const ringRadius = 13;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (scrollProgress / 100) * ringCircumference;

  return (
    <div
      dir="rtl"
      className={`fixed bottom-5 left-5 z-[120] flex items-center backdrop-blur-xl rounded-2xl p-1.5 border transition-all ${
        isLight
          ? 'bg-white/95 border-slate-300/90 shadow-[0_12px_32px_rgba(15,23,42,0.12)]'
          : 'bg-[#030712]/85 border-slate-800/90 shadow-[0_12px_32px_rgba(0,0,0,0.65)]'
      }`}
    >
      <ThemeAndFontButtons />

      {/* زر الصعود للأعلى مدمج بنفس أبعاد وتصميم الشريط */}
      <div
        className={`flex items-center overflow-hidden transition-all duration-300 ${
          showScrollTop
            ? 'max-w-[56px] opacity-100 mr-2'
            : 'max-w-0 opacity-0 mr-0 pointer-events-none'
        }`}
      >
        <div className={`h-5 w-[1px] ml-2 shrink-0 ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

        <button
          type="button"
          onClick={scrollToTop}
          title="العودة إلى أعلى الصفحة"
          aria-label="العودة إلى أعلى الصفحة"
          className={`group relative w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
            isLight
              ? 'bg-white hover:bg-cyan-50 border-slate-300 hover:border-cyan-500 text-cyan-700'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 hover:border-cyan-400/60 text-cyan-400'
          }`}
        >
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            viewBox="0 0 36 36"
            aria-hidden="true"
          >
            <circle
              cx="18"
              cy="18"
              r={ringRadius}
              fill="none"
              stroke={isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(255, 255, 255, 0.08)'}
              strokeWidth="2"
            />
            <circle
              cx="18"
              cy="18"
              r={ringRadius}
              fill="none"
              stroke={isLight ? '#0E7490' : '#22D3EE'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringDashOffset}
              className="transition-[stroke-dashoffset] duration-150 ease-out"
            />
          </svg>

          <ArrowUp
            size={15}
            className="relative z-10 transition-transform duration-200 group-hover:-translate-y-0.5"
          />
        </button>
      </div>
    </div>
  );
};

export default AccessibilityControls;