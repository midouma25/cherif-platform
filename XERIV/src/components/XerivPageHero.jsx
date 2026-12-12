import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowUpLeft } from 'lucide-react';
import XerivDynamicSlot from './XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const THEME_CONFIG = {
  cyan: {
    gridColor: 'rgba(34,211,238,0.16)',
    radialGlow: 'from-cyan-500/15',
    badgeBorder: 'border-cyan-500/30 text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.15)]',
    dotColor: 'bg-cyan-400',
    titleGradient: 'from-cyan-300 via-blue-400 to-indigo-400',
    primaryBtn:
      'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.35)]',
    secondaryBorder: 'hover:border-cyan-400/50',
    secondaryIcon: 'text-cyan-400'
  },
  indigo: {
    gridColor: 'rgba(99,102,241,0.16)',
    radialGlow: 'from-indigo-500/15',
    badgeBorder: 'border-indigo-500/30 text-indigo-300 shadow-[0_0_30px_rgba(99,102,241,0.15)]',
    dotColor: 'bg-indigo-400',
    titleGradient: 'from-indigo-300 via-blue-400 to-cyan-300',
    primaryBtn:
      'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_35px_rgba(99,102,241,0.35)]',
    secondaryBorder: 'hover:border-indigo-400/50',
    secondaryIcon: 'text-indigo-400'
  },
  amber: {
    gridColor: 'rgba(245,158,11,0.16)',
    radialGlow: 'from-amber-500/15',
    badgeBorder: 'border-amber-500/30 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    dotColor: 'bg-amber-400',
    titleGradient: 'from-amber-300 via-yellow-300 to-emerald-400',
    primaryBtn:
      'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.35)]',
    secondaryBorder: 'hover:border-amber-400/50',
    secondaryIcon: 'text-amber-400'
  },
  emerald: {
    gridColor: 'rgba(16,185,129,0.16)',
    radialGlow: 'from-emerald-500/15',
    badgeBorder: 'border-emerald-500/30 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    dotColor: 'bg-emerald-400',
    titleGradient: 'from-emerald-300 via-teal-300 to-cyan-400',
    primaryBtn:
      'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_35px_rgba(16,185,129,0.35)]',
    secondaryBorder: 'hover:border-emerald-400/50',
    secondaryIcon: 'text-emerald-400'
  }
};

const TELEMETRY_LABEL_COLORS = {
  cyan: 'text-cyan-400',
  indigo: 'text-indigo-400',
  emerald: 'text-emerald-400',
  amber: 'text-amber-400'
};

export default function XerivPageHero({
  slotId,
  accent = 'cyan',
  badge,
  titleLine1,
  titleLine2,
  description,
  primaryAction,
  secondaryAction,
  telemetry = [],
  fallbackVideoUrl = ''
}) {
  const { theme: appTheme } = useTheme();
  const isLight = appTheme === 'light';
  const theme = THEME_CONFIG[accent] || THEME_CONFIG.cyan;
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setFallbackFailed(false);
  }, [fallbackVideoUrl]);

  const cleanFallbackUrl =
    typeof fallbackVideoUrl === 'string' ? fallbackVideoUrl.trim() : '';

  const renderPrimaryButton = () => {
    if (!primaryAction) return null;
    const content = (
      <>
        <span>{primaryAction.label}</span>
        {primaryAction.icon === 'arrow' ? <ArrowUpLeft size={18} /> : <ChevronDown size={18} />}
      </>
    );

    const classes = `${theme.primaryBtn} px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer`;

    if (primaryAction.to) {
      return (
        <Link to={primaryAction.to} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button type="button" onClick={primaryAction.onClick} className={classes}>
        {content}
      </button>
    );
  };

  const renderSecondaryButton = () => {
    if (!secondaryAction) return null;
    const content = (
      <>
        <span>{secondaryAction.label}</span>
        <ArrowUpLeft size={18} className={theme.secondaryIcon} />
      </>
    );

    const classes = `bg-slate-950/85 hover:bg-slate-900 text-slate-100 border border-white/15 ${theme.secondaryBorder} px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all backdrop-blur-xl cursor-pointer`;

    if (secondaryAction.to) {
      return (
        <Link to={secondaryAction.to} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button type="button" onClick={secondaryAction.onClick} className={classes}>
        {content}
      </button>
    );
  };

  return (
    <section
      className="xeriv-preserve-dark relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#030712] pt-28 pb-12"
      dir="rtl"
    >
      <XerivDynamicSlot
        slotId={slotId}
        variant="background"
        className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen pointer-events-none"
        fallback={
          cleanFallbackUrl && !fallbackFailed ? (
            <video
              key={cleanFallbackUrl}
              src={cleanFallbackUrl}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setFallbackFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
            />
          ) : null
        }
      />

      <div
        className="absolute inset-0 opacity-[0.14] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/50 ${
          isLight ? 'to-[#f8fafc]' : 'to-[#030712]'
        } pointer-events-none`}
      />
      <div
        className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${theme.radialGlow} via-transparent to-transparent pointer-events-none`}
      />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto my-auto flex flex-col items-center animate-fade-in-up py-12">
        <div
          className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-950/80 border ${theme.badgeBorder} text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-xl`}
        >
          <span className={`w-2 h-2 ${theme.dotColor} rounded-full animate-ping`} />
          <span>{badge}</span>
        </div>

        <h1 className="heading-xeriv text-4xl sm:text-6xl md:text-7xl font-black text-white leading-[1.15] mb-6 tracking-tight">
          {titleLine1} <br />
          <span
            className={`text-transparent bg-clip-text bg-gradient-to-l ${theme.titleGradient}`}
          >
            {titleLine2}
          </span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
          {description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {renderPrimaryButton()}
          {renderSecondaryButton()}
        </div>
      </div>

      {telemetry.length > 0 && (
        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#070D19]/90 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
            {telemetry.map((item, idx) => {
              const borderClass =
                idx === 0 || idx === 2
                  ? 'border-l border-slate-800/80 pl-4'
                  : idx === 1
                    ? 'md:border-l border-slate-800/80 md:pl-4'
                    : '';

              const labelColor =
                TELEMETRY_LABEL_COLORS[item.accent] || TELEMETRY_LABEL_COLORS.cyan;

              return (
                <div key={idx} className={borderClass}>
                  <p className={`text-[11px] font-mono ${labelColor} uppercase tracking-wider`}>
                    {item.label}
                  </p>
                  <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1" dir="ltr">
                    {item.value}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.sublabel}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}