import React, { useState } from 'react';
import {
  MonitorSmartphone,
  CheckCircle2,
  PauseCircle,
  Eye,
  EyeOff,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertTriangle,
  Calendar,
  Cpu,
} from 'lucide-react';
import {
  formatSafeDate,
  maskLicenseKey,
  getLicenseStatusMeta,
  getSurfaceClasses,
} from './dashboardUtils';

const LicenseCard = ({
  license,
  isLight,
  compact = false,
  isRevealed,
  isCopied,
  isSupportCopied,
  onToggleReveal,
  onCopyKey,
  onCopySupport,
}) => {
  const [expanded, setExpanded] = useState(false);
  const surfaces = getSurfaceClasses(isLight);
  const meta = getLicenseStatusMeta(license?.status, isLight);
  const uiId = license?._uiId || license?._id || license?.licenseKey;
  const matched = license?.matchedSystem || null;

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 transition-colors ${surfaces.subtle}`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            className={`w-11 h-11 shrink-0 border rounded-xl flex items-center justify-center ${
              meta.key === 'suspended'
                ? isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-rose-950/50 border-rose-500/30 text-rose-400'
                : isLight
                ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                : 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400'
            }`}
          >
            <MonitorSmartphone size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h4
                className={`heading-xeriv font-['Alexandria',sans-serif] font-black text-sm truncate ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {license?.systemName || 'نظام XERIV'}
              </h4>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-md inline-flex items-center gap-1 ${meta.badgeClass}`}
              >
                {meta.key === 'suspended' ? <PauseCircle size={10} /> : <CheckCircle2 size={10} />}
                {meta.label}
              </span>
              {matched?.category && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    isLight ? 'bg-slate-200/70 text-slate-700' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {matched.category}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <code
                dir="ltr"
                className={`text-xs font-mono px-2.5 py-1 rounded-lg border ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300'
                }`}
              >
                {isRevealed ? license?.licenseKey || '—' : maskLicenseKey(license?.licenseKey)}
              </code>

              <button
                type="button"
                onClick={() => onToggleReveal(uiId)}
                aria-label={isRevealed ? 'إخفاء مفتاح الترخيص' : 'إظهار مفتاح الترخيص'}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>

              <button
                type="button"
                onClick={() => onCopyKey(uiId, license?.licenseKey)}
                disabled={!license?.licenseKey}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                  isCopied
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {isCopied ? <Check size={13} /> : <Copy size={13} />}
                <span>{isCopied ? 'تم النسخ' : 'نسخ المفتاح'}</span>
              </button>

              {!compact && (
                <button
                  type="button"
                  onClick={() => onCopySupport(uiId, license)}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isSupportCopied
                      ? isLight
                        ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                        : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                      : isLight
                      ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {isSupportCopied ? <Check size={13} /> : <FileText size={13} />}
                  <span>{isSupportCopied ? 'تم نسخ الطلب' : 'نسخ بيانات الدعم'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] text-slate-500 font-bold">
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} /> تاريخ الإصدار: {formatSafeDate(license?.issuedAt)}
              </span>
              {license?._id && (
                <span dir="ltr" className="font-mono text-[10px]">
                  ID: {String(license._id).slice(-6).toUpperCase()}
                </span>
              )}
            </div>
          </div>
        </div>

        {!compact && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer self-start ${
              isLight
                ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>{expanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      {!compact && expanded && (
        <div
          className={`mt-4 pt-4 border-t space-y-3 ${
            isLight ? 'border-slate-200/80' : 'border-slate-800'
          }`}
        >
          {meta.key === 'suspended' && (
            <div
              className={`border rounded-xl p-3 flex items-start gap-2.5 text-xs ${
                isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
              }`}
            >
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed font-bold">
                هذا الترخيص موقوف حالياً من قبل الإدارة. اضغط على «نسخ بيانات الدعم» وأرفقها عند
                مراسلة فريق XERIV لمراجعة التفعيل.
              </p>
            </div>
          )}

          {matched ? (
            <div className="space-y-2.5">
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {matched.desc}
              </p>
              {matched.results && (
                <p
                  className={`text-xs font-bold ${
                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                >
                  الأثر المسجّل: {matched.results}
                </p>
              )}
              {Array.isArray(matched.tech) && matched.tech.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 ml-1">
                    <Cpu size={12} /> التقنيات:
                  </span>
                  {matched.tech.map((t) => (
                    <span
                      key={t}
                      dir="ltr"
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                        isLight
                          ? 'bg-white border-slate-200 text-slate-700'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-relaxed">
              هذا الترخيص مخصص ومصدر لحسابك مباشرةً؛ لا توجد بطاقة عامة مطابقة له في متجر الأنظمة
              حالياً.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default LicenseCard;