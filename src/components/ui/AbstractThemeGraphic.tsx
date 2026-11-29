import React, { useId } from 'react';

export type AbstractGraphicVariant = 'hero' | 'about' | 'crafted' | 'service' | 'map';

interface AbstractThemeGraphicProps {
  variant: AbstractGraphicVariant;
  className?: string;
}

export const AbstractThemeGraphic: React.FC<AbstractThemeGraphicProps> = ({
  variant,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `oh-grad-${variant}-${uid}`;
  const glowId = `oh-glow-${variant}-${uid}`;
  const stripeId = `oh-stripe-${variant}-${uid}`;

  if (variant === 'hero') {
    return (
      <div className={`oh-abstract-graphic oh-abstract-hero ${className}`} aria-hidden="true">
        <svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--oh-primary-pale)" />
              <stop offset="46%" stopColor="var(--oh-primary-light)" />
              <stop offset="100%" stopColor="var(--oh-primary-deep)" />
            </linearGradient>
            <radialGradient id={glowId} cx="72%" cy="28%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="55%" stopColor="var(--oh-primary-soft-pink)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--oh-primary-deep)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="1000" fill={`url(#${gradId})`} />
          <rect width="800" height="1000" fill={`url(#${glowId})`} />
          <circle cx="560" cy="280" r="240" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          <circle cx="560" cy="280" r="165" fill="rgba(255,255,255,0.10)" />
          <circle cx="560" cy="280" r="95" fill="rgba(255,255,255,0.14)" />
          <path
            d="M-40 720 C 160 540, 420 560, 860 360 L 860 1040 L -40 1040 Z"
            fill="var(--oh-primary-mid)"
            fillOpacity="0.58"
          />
          <path
            d="M-40 840 C 210 690, 520 710, 860 550 L 860 1040 L -40 1040 Z"
            fill="var(--oh-primary-deep)"
            fillOpacity="0.72"
          />
          <path
            d="M90 150 H 310 M90 190 H 240 M90 230 H 180"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'about') {
    return (
      <div className={`oh-abstract-graphic oh-abstract-about ${className}`} aria-hidden="true">
        <svg viewBox="0 0 900 1020" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={gradId} x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="var(--oh-primary-pale-tint)" />
              <stop offset="48%" stopColor="var(--oh-primary-soft-pink)" />
              <stop offset="100%" stopColor="var(--oh-primary-mid)" />
            </linearGradient>
            <pattern id={stripeId} width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="900" height="1020" fill={`url(#${gradId})`} />
          <rect width="900" height="1020" fill={`url(#${stripeId})`} />
          <circle cx="240" cy="310" r="220" fill="var(--oh-primary)" fillOpacity="0.32" />
          <circle cx="640" cy="680" r="260" fill="var(--oh-primary-deep)" fillOpacity="0.34" />
          <rect
            x="160"
            y="240"
            width="580"
            height="540"
            rx="44"
            fill="none"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="2.5"
          />
          <path
            d="M160 660 Q 430 430 740 580"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="3"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'crafted') {
    return (
      <div className={`oh-abstract-graphic oh-abstract-crafted ${className}`} aria-hidden="true">
        <svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--oh-primary-deep)" />
              <stop offset="52%" stopColor="var(--oh-primary)" />
              <stop offset="100%" stopColor="var(--oh-primary-pale)" />
            </linearGradient>
          </defs>
          <rect width="800" height="1000" fill={`url(#${gradId})`} />
          <path
            d="M-60 320 C 180 180, 480 420, 860 210 L 860 1000 L -60 1000 Z"
            fill="var(--oh-primary-mid)"
            fillOpacity="0.46"
          />
          <path
            d="M-60 580 C 220 440, 510 660, 860 470 L 860 1000 L -60 1000 Z"
            fill="var(--oh-primary-deep)"
            fillOpacity="0.58"
          />
          <path
            d="M80 140 Q 420 290 740 120"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="3"
          />
          <path
            d="M60 220 Q 410 380 760 200"
            fill="none"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="2"
          />
          <circle cx="660" cy="790" r="220" fill="var(--oh-primary-light)" fillOpacity="0.24" />
        </svg>
      </div>
    );
  }

  if (variant === 'map') {
    return (
      <div className={`oh-abstract-graphic oh-abstract-map ${className}`} aria-hidden="true">
        <svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--oh-primary-pale-tint)" />
              <stop offset="100%" stopColor="var(--oh-primary-pale)" />
            </linearGradient>
            <pattern id={stripeId} width="64" height="64" patternUnits="userSpaceOnUse">
              <path
                d="M 64 0 L 0 0 0 64"
                fill="none"
                stroke="var(--oh-primary-pale-border)"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="800" height="560" fill={`url(#${gradId})`} />
          <rect width="800" height="560" fill={`url(#${stripeId})`} />
          <rect x="64" y="60" width="164" height="122" rx="18" fill="var(--oh-primary-soft-pink)" fillOpacity="0.28" />
          <rect x="520" y="346" width="210" height="148" rx="22" fill="var(--oh-primary-soft-pink)" fillOpacity="0.26" />
          <path
            d="M -20 390 Q 240 270 430 280 T 830 140"
            fill="none"
            stroke="#ffffff"
            strokeWidth="18"
            strokeLinecap="round"
            strokeOpacity="0.88"
          />
          <path
            d="M -20 155 Q 290 215 500 120 T 830 210"
            fill="none"
            stroke="#ffffff"
            strokeWidth="12"
            strokeLinecap="round"
            strokeOpacity="0.72"
          />
          <path
            d="M 275 -20 Q 320 240 265 580"
            fill="none"
            stroke="#ffffff"
            strokeWidth="14"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />
          <path
            d="M 555 -20 Q 490 290 615 580"
            fill="none"
            stroke="#ffffff"
            strokeWidth="10"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          <circle cx="400" cy="276" r="68" fill="var(--oh-primary)" fillOpacity="0.14" />
          <circle cx="400" cy="276" r="38" fill="var(--oh-primary)" fillOpacity="0.24" />
          <circle cx="400" cy="276" r="14" fill="var(--oh-primary)" stroke="#ffffff" strokeWidth="5" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`oh-abstract-graphic oh-abstract-service ${className}`} aria-hidden="true">
      <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--oh-primary-light)" />
            <stop offset="100%" stopColor="var(--oh-primary-deep)" />
          </linearGradient>
        </defs>
        <rect width="600" height="420" fill={`url(#${gradId})`} />
        <circle cx="460" cy="110" r="140" fill="rgba(255,255,255,0.18)" />
        <circle cx="140" cy="340" r="155" fill="var(--oh-primary-soft-pink)" fillOpacity="0.28" />
        <path
          d="M 40 310 Q 280 140 560 250"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
};
