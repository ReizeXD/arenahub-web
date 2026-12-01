import { useState } from 'react';
import { Sport } from '../types/api';
import { SPORT_GRADIENTS, SPORT_LABELS } from '../utils/formatters';

export interface CourtMediaProps {
  name: string;
  sport: Sport;
  imageUrl: string;
  variant?: 'card' | 'detail' | 'compact';
}

function resolveMediaContainerClass(variant: CourtMediaProps['variant']): string {
  if (variant === 'detail') {
    return 'court-media court-media--detail';
  }
  if (variant === 'compact') {
    return 'court-media court-media--compact';
  }
  return 'court-media';
}

export function CourtMedia({ name, sport, imageUrl, variant = 'card' }: CourtMediaProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const trimmedUrl = imageUrl.trim();
  const showFallback = !trimmedUrl || failedUrl === trimmedUrl;

  return (
    <div
      className={resolveMediaContainerClass(variant)}
      style={showFallback ? { background: SPORT_GRADIENTS[sport] } : undefined}
    >
      {!showFallback ? (
        <img
          src={trimmedUrl}
          alt={`Foto da quadra ${name}`}
          className="court-media-img"
          loading="lazy"
          onError={() => setFailedUrl(trimmedUrl)}
        />
      ) : (
        <div className="court-media-fallback" aria-hidden="true">
          <span className="court-media-fallback-text">{SPORT_LABELS[sport]}</span>
        </div>
      )}
      <span className="court-sport-badge">{SPORT_LABELS[sport]}</span>
    </div>
  );
}
