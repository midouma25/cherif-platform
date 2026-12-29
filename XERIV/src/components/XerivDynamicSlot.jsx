import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, Volume2, VolumeX, Sparkles } from 'lucide-react';

const RAW_API = String(import.meta.env.VITE_API_URL || '').trim();
const XERIV_API = RAW_API
  ? RAW_API.replace(/\/+$/, '').replace(/\/api$/i, '')
  : (import.meta.env.PROD ? '' : 'http://localhost:5001');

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
          data?.activeSlots &&
          typeof data.activeSlots === 'object' &&
          !Array.isArray(data.activeSlots)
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
          if (
            parsed?.type === 'MANIFEST_UPDATED' &&
            parsed.activeSlots &&
            typeof parsed.activeSlots === 'object' &&
            !Array.isArray(parsed.activeSlots)
          ) {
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

const SAFE_DATA_URI_RE =
  /^data:(image\/(png|jpeg|jpg|webp|gif|avif)|video\/(mp4|webm|ogg));base64,/i;

const resolveAssetUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\\]/.test(trimmed)) return null;
  if (trimmed.startsWith('//')) return null;

  if (
    trimmed.includes('coverr.co') ||
    trimmed.includes('localhost:5000') ||
    trimmed.includes('127.0.0.1:5000')
  ) {
    return null;
  }

  if (trimmed.startsWith('data:')) {
    return SAFE_DATA_URI_RE.test(trimmed) ? trimmed : null;
  }

  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.username || parsed.password) return null;
      const allowed = import.meta.env.PROD
        ? parsed.protocol === 'https:'
        : parsed.protocol === 'https:' || parsed.protocol === 'http:';
      return allowed ? parsed.href : null;
    } catch {
      return null;
    }
  }

  return `${XERIV_API}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const resolveSafeActionUrl = (ctaLink, linkedCourseSlug) => {
  const candidate = typeof ctaLink === 'string' ? ctaLink.trim() : '';
  if (candidate && !/[\u0000-\u001f\\]/.test(candidate)) {
    if (candidate.startsWith('/') && !candidate.startsWith('//')) {
      return { url: candidate, external: false };
    }
    try {
      const parsed = new URL(candidate);
      if (!parsed.username && !parsed.password) {
        const allowed = import.meta.env.PROD
          ? parsed.protocol === 'https:'
          : parsed.protocol === 'https:' || parsed.protocol === 'http:';
        if (allowed) {
          return { url: parsed.href, external: true };
        }
      }
    } catch {
      // تجاهل الرابط غير الصالح
    }
  }

  if (typeof linkedCourseSlug === 'string' && linkedCourseSlug.trim()) {
    const slug = linkedCourseSlug.trim();
    if (/^[\p{L}\p{N}_-]+$/u.test(slug)) {
      return { url: `/forge/${encodeURIComponent(slug)}`, external: false };
    }
  }

  return null;
};

const isVideoMedia = (asset, resolvedUrl) => {
  if (!resolvedUrl) return false;
  const declaredType = String(asset?.mediaType || '').toLowerCase();
  if (declaredType.includes('video')) return true;
  if (resolvedUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(resolvedUrl);
};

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
  variant = 'showcase',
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

  const asset =
    slotId && slotsMap && Object.prototype.hasOwnProperty.call(slotsMap, slotId)
      ? slotsMap[slotId] || null
      : null;

  useEffect(() => {
    setHasError(false);
  }, [slotId, asset?.mediaUrl]);

  const resolvedFallback =
    fallback !== null
      ? fallback
      : variant === 'background'
        ? <DefaultAmbientBackground slotId={slotId} />
        : null;

  if (slotsMap === null) {
    return resolvedFallback;
  }

  const resolvedMediaUrl = resolveAssetUrl(asset?.mediaUrl);

  if (!asset || !resolvedMediaUrl || hasError) {
    return resolvedFallback;
  }

  const resolvedPosterUrl = resolveAssetUrl(asset.posterUrl);
  const isVideo = isVideoMedia(asset, resolvedMediaUrl);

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

  const safeAction = resolveSafeActionUrl(asset.ctaLink, asset.linkedCourseSlug);

  const isCompactCard = variant === 'card';

  return (
    <div
      className={`xeriv-preserve-dark relative overflow-hidden border border-white/[0.08] bg-[#04070F] shadow-[0_20px_50px_rgba(0,0,0,0.55)] group ${
        isCompactCard ? 'rounded-2xl' : 'rounded-3xl'
      } ${className}`}
    >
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

      <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/15 to-transparent pointer-events-none" />

      {showControls && (
        <div
          className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none"
          dir="ltr"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 text-[10px] font-mono font-bold text-cyan-300 tracking-wider">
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

      {(asset.title || safeAction) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-20 flex flex-wrap items-center justify-between gap-3 bg-slate-950/85 backdrop-blur-xl border border-white/10 ${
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

          {safeAction &&
            (safeAction.external ? (
              <a
                href={safeAction.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3.5 py-1.5 rounded-xl transition shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span>{asset.ctaText || 'استكشف الآن'}</span>
                <ArrowUpLeft size={13} />
              </a>
            ) : (
              <Link
                to={safeAction.url}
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