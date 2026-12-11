import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, Volume2, VolumeX, Sparkles } from 'lucide-react';

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const XERIV_API = RAW_API.replace(/\/api\/?$/, '');

export default function XerivDynamicSlot({
  slotId,
  variant = 'showcase', // 'background' | 'showcase' | 'card'
  className = '',
  fallback = null,
  showControls = true
}) {
  const [asset, setAsset] = useState(null);
  const [muted, setMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    fetch(`${XERIV_API}/api/xeriv-media/manifest`)
      .then((r) => r.json())
      .then((data) => {
        if (isMounted && data?.activeSlots?.[slotId]) {
          setHasError(false);
          setAsset(data.activeSlots[slotId]);
        }
      })
      .catch(() => {});

    const evtSource = new EventSource(`${XERIV_API}/api/xeriv-media/stream`);
    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'MANIFEST_UPDATED' && parsed.activeSlots?.[slotId]) {
          setHasError(false);
          setAsset(parsed.activeSlots[slotId]);
        }
      } catch {}
    };

    return () => {
      isMounted = false;
      evtSource.close();
    };
  }, [slotId]);

  useEffect(() => {
    setHasError(false);
  }, [asset?.mediaUrl]);

  if (!asset || !asset.mediaUrl || hasError) {
    return fallback;
  }

  const resolvedMediaUrl = asset.mediaUrl.startsWith('http')
    ? asset.mediaUrl
    : `${XERIV_API}${asset.mediaUrl}`;

  const resolvedPosterUrl = asset.posterUrl
    ? asset.posterUrl.startsWith('http')
      ? asset.posterUrl
      : `${XERIV_API}${asset.posterUrl}`
    : undefined;

  // 1. وضع الخلفية الكاملة (Landing Hero & Page Heroes)
  if (variant === 'background') {
    return asset.mediaType === 'video' ? (
      <video
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        poster={resolvedPosterUrl}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setHasError(true)}
        className={className}
      />
    ) : (
      <img
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        alt={asset.title || slotId}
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

      {asset.mediaType === 'video' ? (
        <video
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          poster={resolvedPosterUrl}
          autoPlay
          loop
          muted={muted}
          playsInline
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      ) : (
        <img
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          alt={asset.title || slotId}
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
            XERIV // {slotId.toUpperCase()}
          </span>

          {asset.mediaType === 'video' && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-slate-200 hover:text-cyan-300 flex items-center justify-center transition"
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