import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, Volume2, VolumeX, Sparkles } from 'lucide-react';

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const XERIV_API = RAW_API.replace(/\/api\/?$/, '');

// مخزن مركزي مشترك لمنع تكرار طلبات الشبكة واتصالات SSE عند تعدد المنافذ في نفس الصفحة
let cachedSlots = null;
let isFetchingManifest = false;
let sharedEventSource = null;
const subscribers = new Set();

function notifySubscribers() {
  subscribers.forEach((listener) => listener(cachedSlots));
}

function ensureMediaSync() {
  if (!cachedSlots && !isFetchingManifest) {
    isFetchingManifest = true;
    fetch(`${XERIV_API}/api/xeriv-media/manifest`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        cachedSlots =
          data?.activeSlots && typeof data.activeSlots === 'object'
            ? data.activeSlots
            : {};
        notifySubscribers();
      })
      .catch(() => {
        cachedSlots = cachedSlots || {};
        notifySubscribers();
      })
      .finally(() => {
        isFetchingManifest = false;
      });
  }

  if (!sharedEventSource && typeof window !== 'undefined' && 'EventSource' in window) {
    try {
      sharedEventSource = new EventSource(`${XERIV_API}/api/xeriv-media/stream`);
      sharedEventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed.type === 'MANIFEST_UPDATED' && parsed.activeSlots) {
            cachedSlots = parsed.activeSlots;
            notifySubscribers();
          }
        } catch {
          // تجاهل الرسائل غير المهيكلة
        }
      };
    } catch {
      sharedEventSource = null;
    }
  }
}

const resolveAssetUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // حظر الروابط الخارجية التالفة أو منافذ التطوير القديمة لمنع أخطاء 404
  if (
    trimmed.includes('coverr.co') ||
    trimmed.includes('localhost:5000') ||
    trimmed.includes('127.0.0.1:5000')
  ) {
    return null;
  }

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  return `${XERIV_API}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const isVideoMedia = (asset, resolvedUrl) => {
  if (!resolvedUrl) return false;
  const declaredType = String(asset?.mediaType || '').toLowerCase();
  if (declaredType.includes('video')) return true;
  if (resolvedUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(resolvedUrl);
};

// مكون فيديو يضمن التشغيل التلقائي ويمنع تمرير src فارغ نهائياً
const SafeAutoPlayVideo = ({ src, poster, muted = true, className = '', onError }) => {
  const videoRef = useCallback(
    (node) => {
      if (!node || !src) return;
      node.defaultMuted = true;
      node.muted = muted;
      const playPromise = node.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          node.muted = true;
          node.play().catch(() => {});
        });
      }
    },
    [src, muted]
  );

  if (!src) return null;

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster || undefined}
      autoPlay
      loop
      muted={muted}
      playsInline
      preload="auto"
      onError={onError}
      className={className}
    />
  );
};

// خلفية حركية مدمجة تعمل تلقائياً في وضع background عندما لا يكون هناك فيديو مرفوع للمنفذ
const DefaultAmbientBackground = ({ slotId = '' }) => {
  const id = String(slotId).toLowerCase();
  const isVault = id.includes('vault');
  const isDecks = id.includes('decks');

  const primaryGlow = isVault
    ? 'bg-amber-500/20'
    : isDecks
      ? 'bg-emerald-500/20'
      : 'bg-cyan-500/20';

  const secondaryGlow = isVault
    ? 'bg-cyan-500/15'
    : isDecks
      ? 'bg-teal-500/15'
      : 'bg-indigo-500/20';

  const ringBorder = isVault
    ? 'border-amber-400/20'
    : isDecks
      ? 'border-emerald-400/20'
      : 'border-cyan-400/20';

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      <style>{`
        @keyframes xerivOrbitSlow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes xerivOrbitReverse {
          from { transform: translate(-50%, -50%) rotate(360deg); }
          to { transform: translate(-50%, -50%) rotate(0deg); }
        }
        @keyframes xerivAmbientPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.65; transform: scale(1.12); }
        }
      `}</style>

      <div
        className={`absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] ${primaryGlow}`}
        style={{ animation: 'xerivAmbientPulse 7s ease-in-out infinite' }}
      />
      <div
        className={`absolute bottom-1/4 left-1/4 w-[440px] h-[440px] rounded-full blur-[130px] ${secondaryGlow}`}
        style={{ animation: 'xerivAmbientPulse 9s ease-in-out infinite 2s' }}
      />
      <div
        className={`absolute top-1/2 left-1/2 w-[660px] h-[660px] rounded-full border border-dashed ${ringBorder}`}
        style={{ animation: 'xerivOrbitSlow 45s linear infinite' }}
      />
      <div
        className={`absolute top-1/2 left-1/2 w-[460px] h-[460px] rounded-full border ${ringBorder}`}
        style={{ animation: 'xerivOrbitReverse 32s linear infinite' }}
      />
    </div>
  );
};

export default function XerivDynamicSlot({
  slotId,
  variant = 'showcase', // 'background' | 'showcase' | 'card'
  className = '',
  fallback = null,
  showControls = true
}) {
  const [slotsMap, setSlotsMap] = useState(() => cachedSlots);
  const [muted, setMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleUpdate = (latestSlots) => {
      setSlotsMap(latestSlots ? { ...latestSlots } : {});
    };

    subscribers.add(handleUpdate);
    ensureMediaSync();

    if (cachedSlots) {
      setSlotsMap({ ...cachedSlots });
    }

    return () => {
      subscribers.delete(handleUpdate);
      if (subscribers.size === 0 && sharedEventSource) {
        sharedEventSource.close();
        sharedEventSource = null;
      }
    };
  }, []);

  const asset = slotId && slotsMap ? slotsMap[slotId] || null : null;

  useEffect(() => {
    setHasError(false);
  }, [slotId, asset?.mediaUrl]);

  const resolvedFallback =
    fallback !== null
      ? fallback
      : variant === 'background'
        ? <DefaultAmbientBackground slotId={slotId} />
        : null;

  // أثناء جلب المانيفست لأول مرة، اعرض البديل الحركي فوراً بدلاً من ترك الشاشة فارغة
  if (slotsMap === null) {
    return resolvedFallback;
  }

  const resolvedMediaUrl = resolveAssetUrl(asset?.mediaUrl);

  if (!asset || !resolvedMediaUrl || hasError) {
    return resolvedFallback;
  }

  const resolvedPosterUrl = resolveAssetUrl(asset.posterUrl);
  const isVideo = isVideoMedia(asset, resolvedMediaUrl);

  // 1. وضع الخلفية الكاملة (Landing Hero & Page Heroes)
  if (variant === 'background') {
    return isVideo ? (
      <SafeAutoPlayVideo
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        poster={resolvedPosterUrl}
        muted={true}
        onError={() => setHasError(true)}
        className={className}
      />
    ) : (
      <img
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        alt={asset.title || slotId || ''}
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  const actionUrl =
    asset.ctaLink ||
    (asset.linkedCourseSlug ? `/forge/${asset.linkedCourseSlug}` : '');

  const isCompactCard = variant === 'card';

  // 2. وضع المسرح السينمائي (Showcase) أو البطاقة المدمجة (Card)
  return (
    <div
      className={`relative overflow-hidden border border-white/[0.08] bg-[#04070F] shadow-[0_20px_50px_rgba(0,0,0,0.65)] group ${
        isCompactCard ? 'rounded-2xl' : 'rounded-3xl'
      } ${className}`}
    >
      {/* إطار علوي تقني دقيق (HUD Top Hairline) */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent z-20 pointer-events-none" />

      {isVideo ? (
        <SafeAutoPlayVideo
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          poster={resolvedPosterUrl}
          muted={muted}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      ) : (
        <img
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          alt={asset.title || slotId || ''}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      )}

      {/* تدرج سفلي ناعم لقراءة النصوص بوضوح */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/15 to-transparent pointer-events-none" />

      {/* شارة LIVE وزر الصوت للفيديو */}
      {showControls && (
        <div
          className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none"
          dir="ltr"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/10 text-[10px] font-mono font-bold text-cyan-300 tracking-wider">
            <Sparkles size={11} className="text-cyan-400" />
            XERIV // {String(slotId || 'LIVE').toUpperCase()}
          </span>

          {isVideo && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-slate-200 hover:text-cyan-300 flex items-center justify-center transition cursor-pointer"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          )}
        </div>
      )}

      {/* شريط العنوان وزر الإجراء السفلي */}
      {(asset.title || actionUrl) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-20 flex flex-wrap items-center justify-between gap-3 bg-slate-950/80 backdrop-blur-xl border border-white/10 ${
            isCompactCard
              ? 'bottom-2.5 right-2.5 left-2.5 px-3.5 py-2 rounded-xl'
              : 'bottom-4 right-4 left-4 px-5 py-3 rounded-2xl'
          }`}
        >
          <span
            className={`font-black text-white line-clamp-1 ${
              isCompactCard ? 'text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            {asset.title}
          </span>

          {actionUrl &&
            (actionUrl.startsWith('http') ? (
              <a
                href={actionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3.5 py-1.5 rounded-xl transition shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span>{asset.ctaText || 'استكشف الآن'}</span>
                <ArrowUpLeft size={13} />
              </a>
            ) : (
              <Link
                to={actionUrl}
                className="inline-flex items-center gap-1 text-[11px] font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3.5 py-1.5 rounded-xl transition shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span>{asset.ctaText || 'استكشف الآن'}</span>
                <ArrowUpLeft size={13} />
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}