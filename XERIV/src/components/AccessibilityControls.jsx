import React from 'react';
import { Sun, Moon, Type, Plus, Minus } from 'lucide-react';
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
    canDecrease,
  } = useTheme();

  const isLight = theme === 'light';

  return (
    <div className="flex items-center gap-2" dir="rtl">
      {/* زر التبديل بين الوضع الليلي والوضع المضيء */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع المضيء'}
        aria-label="تبديل السمة"
        className={`inline-flex items-center gap-2 px-3.5 h-9 rounded-xl border text-xs font-black transition-all ${
          isLight
            ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-300 shadow-sm'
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

      {/* فاصل بصري */}
      <div className={`h-5 w-[1px] ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

      {/* أزرار التحكم في حجم الكتابة */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={increaseFontScale}
          disabled={!canIncrease}
          title="تكبير حجم الخط"
          aria-label="تكبير حجم الخط"
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed ${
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
          className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-bold transition-all ${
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
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed ${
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
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`fixed bottom-5 left-5 z-[120] backdrop-blur-xl rounded-2xl p-1.5 border transition-all ${
        isLight
          ? 'bg-white/90 border-slate-300/90 shadow-[0_12px_32px_rgba(15,23,42,0.12)]'
          : 'bg-[#030712]/85 border-slate-800/90 shadow-[0_12px_32px_rgba(0,0,0,0.65)]'
      }`}
    >
      <ThemeAndFontButtons />
    </div>
  );
};

export default AccessibilityControls;