import { useState } from 'react';
import { Tv, Film, Clapperboard } from 'lucide-react';
import type { ContentKind } from '../types/streamnova';

interface MediaArtworkProps {
  src?: string;
  alt: string;
  kind?: ContentKind;
  className?: string;
  fallbackLabel?: string;
}

export function MediaArtwork({
  src,
  alt,
  kind = 'live',
  className = '',
  fallbackLabel,
}: MediaArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = kind === 'movie' ? Film : kind === 'series' ? Clapperboard : Tv;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161922] via-[#101218] to-[#08090c] text-white/70 px-4 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-6 h-6 mb-1.5 opacity-60" strokeWidth={1.6} />
        <span className="text-xs font-medium tracking-tight text-white/80 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
