import React from 'react';
import { ArtworkKind } from '../types/runway';

interface ProductArtworkProps {
  kind: ArtworkKind;
  primaryColor: string;
  secondaryColor?: string;
  className?: string;
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  kind,
  primaryColor,
  secondaryColor = '#e4e4e7',
  className = 'w-14 h-14',
}) => {
  const isLight = (hex: string) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return r * 0.299 + g * 0.587 + b * 0.114 > 205;
  };

  const outlineColor = isLight(primaryColor) ? '#a1a1aa' : 'rgba(0,0,0,0.22)';

  if (kind === 'knit' || kind === 'sweatshirt') {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path
          d="M27 16C29.5 21 34 23 40 23C46 23 50.5 21 53 16L65 21L71 48L60 51L57 34V65H23V34L20 51L9 48L15 21L27 16Z"
          fill={primaryColor}
          stroke={outlineColor}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M28 16.5C30.8 20.8 34.8 22.8 40 22.8C45.2 22.8 49.2 20.8 52 16.5"
          stroke={secondaryColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="23" y="61" width="34" height="4" rx="1" fill={primaryColor} stroke={outlineColor} strokeWidth="1" />
        {kind === 'knit' && (
          <g stroke="rgba(255,255,255,0.14)" strokeWidth="1">
            <line x1="30" y1="26" x2="30" y2="60" />
            <line x1="36" y1="26" x2="36" y2="60" />
            <line x1="44" y1="26" x2="44" y2="60" />
            <line x1="50" y1="26" x2="50" y2="60" />
          </g>
        )}
      </svg>
    );
  }

  if (kind === 'tee') {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path
          d="M28 17C31 21 35 22.5 40 22.5C45 22.5 49 21 52 17L68 23L64 38L56 35V65H24V35L16 38L12 23L28 17Z"
          fill={primaryColor}
          stroke={outlineColor}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M28.5 17.5C31.2 21.3 35.1 22.8 40 22.8C44.9 22.8 48.8 21.3 51.5 17.5"
          stroke={outlineColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === 'denim' || kind === 'trouser') {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path
          d="M24 14H56L60 67H44L40 36L36 67H20L24 14Z"
          fill={primaryColor}
          stroke={outlineColor}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <line x1="24" y1="19" x2="56" y2="19" stroke={outlineColor} strokeWidth="1.2" />
        <line x1="40" y1="19" x2="40" y2="28" stroke={outlineColor} strokeWidth="1.2" />
        {kind === 'denim' ? (
          <>
            <path d="M24 23C28 24 30 21 31 19" stroke={secondaryColor} strokeWidth="1.1" />
            <path d="M56 23C52 24 50 21 49 19" stroke={secondaryColor} strokeWidth="1.1" />
          </>
        ) : (
          <>
            <line x1="31" y1="22" x2="28" y2="65" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <line x1="49" y1="22" x2="52" y2="65" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          </>
        )}
      </svg>
    );
  }

  // Sneaker
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 48C12 43 15 39 21 38L30 27L38 30C42 35 49 39 58 40C65 41 69 44 69 49V53H12V48Z"
        fill={primaryColor}
        stroke={outlineColor}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 52H69V56C69 57.5 67.8 58.5 66.3 58.5H14.5C13 58.5 12 57.5 12 56V52Z"
        fill={secondaryColor}
        stroke={outlineColor}
        strokeWidth="1.3"
      />
      <path d="M35 33L42 35M38 36L45 38" stroke={secondaryColor} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22 45C28 45 34 42 39 38" stroke={secondaryColor} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
};
