import React, { useEffect, useRef, useState } from 'react';

interface EyebrowProps {
  label: string;
  onDark?: boolean;
  className?: string;
}

export const Eyebrow: React.FC<EyebrowProps> = ({ label, onDark = false, className = '' }) => (
  <div className={`eyebrow ${onDark ? 'on-dark' : ''} ${className}`}>
    <span className="eyebrow-line" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

interface AnimatedHeadingProps {
  lines: string[][];
  highlightWord: string;
  sectionNum?: string;
  align?: 'left' | 'right';
  onDark?: boolean;
  className?: string;
  headingStyle?: React.CSSProperties;
  underlineColor?: string;
  as?: 'h2' | 'h3';
  immediate?: boolean;
}

function normalizeToken(text: string): string {
  return text.replace(/[.,!?]/g, '').toLowerCase();
}

/**
 * Word-by-word rise-from-mask Anton heading with optional outlined section number
 * and gradient-clipped keyword(s) + animated underline stroke.
 */
export const AnimatedHeading: React.FC<AnimatedHeadingProps> = ({
  lines,
  highlightWord,
  sectionNum,
  align = 'left',
  onDark = false,
  className = '',
  headingStyle,
  underlineColor = 'var(--oh-primary)',
  as: Tag = 'h2',
  immediate = false,
}) => {
  let wordIndex = 0;

  const targetTokens = highlightWord
    .trim()
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);
  const targetSet = new Set(targetTokens);

  return (
    <div className={`heading-stage ${immediate ? 'sh' : ''}`}>
      {sectionNum && (
        <span
          className={`section-bg-num ${align === 'right' ? 'right' : ''} ${
            onDark ? 'on-dark' : ''
          }`}
          aria-hidden="true"
        >
          {sectionNum}
        </span>
      )}
      <Tag className={`an section-heading ${className}`} style={headingStyle}>
        {lines.map((lineWords, lineIdx) => (
          <React.Fragment key={lineIdx}>
            {lineWords.map((word, wIdx) => {
              const currentIdx = wordIndex++;
              const normalizedWord = normalizeToken(word);
              const isHighlighted =
                normalizedWord.length > 0 && targetSet.has(normalizedWord);

              return (
                <React.Fragment key={`${lineIdx}-${wIdx}`}>
                  <span className="word-mask">
                    <span
                      className={`word-inner ${immediate ? 'show-now' : ''} ${
                        isHighlighted ? 'kw-highlight' : ''
                      }`}
                      style={{ transitionDelay: `${Math.min(currentIdx * 45, 360)}ms` }}
                    >
                      {isHighlighted ? (
                        <span className={onDark ? 'kw-text-light' : 'kw-text-gradient'}>
                          {word}
                        </span>
                      ) : (
                        word
                      )}
                      {isHighlighted && (
                        <svg
                          className="kw-underline"
                          viewBox="0 0 120 8"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect
                            className="kw-underline-bar"
                            x="0"
                            y="2"
                            width="120"
                            height="4.5"
                            rx="2.25"
                            fill={underlineColor}
                          />
                        </svg>
                      )}
                    </span>
                  </span>
                  {wIdx < lineWords.length - 1 ? ' ' : ''}
                </React.Fragment>
              );
            })}
            {lineIdx < lines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Tag>
    </div>
  );
};

interface SiteImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

/**
 * Tinted-placeholder opacity fade-in image (zero CLS, zero filter blur).
 */
export const SiteImage: React.FC<SiteImageProps> = ({
  className = '',
  onLoad,
  onError,
  src,
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const effectiveSrc = failed && src !== '/placeholder.svg' ? '/placeholder.svg' : src;

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={effectiveSrc}
      decoding="async"
      {...rest}
      className={`site-fade-img ${loaded ? 'is-loaded' : ''} ${className}`}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        if (!failed && src !== '/placeholder.svg') {
          setFailed(true);
        } else {
          setLoaded(true);
        }
        onError?.(e);
      }}
    />
  );
};
