import React from 'react';
import { ArrowUpRight, Award, Building2, Clock, ShieldCheck } from 'lucide-react';
import { AnimatedHeading, Eyebrow, SiteImage } from './ui/SectionHeading';
import { AbstractThemeGraphic } from './ui/AbstractThemeGraphic';
import { useIsHosted, useSiteConfig } from '../context/SiteConfigContext';

const CARD_ICONS = [Award, Building2, Clock, ShieldCheck];

function computeBusinessHeadingStyle(text: string): React.CSSProperties | undefined {
  const len = text.trim().length;
  if (len <= 20) return undefined;
  if (len <= 32) {
    return { fontSize: 'clamp(32px, 4vw, 56px)' };
  }
  return { fontSize: 'clamp(28px, 3.3vw, 46px)' };
}

export const AboutUsSection: React.FC = () => {
  const { details } = useSiteConfig();
  const isHosted = useIsHosted();
  const { about } = details;

  const effectiveBusinessName = details.businessName.trim() || 'Your business name';
  const highlightName = about.headingHighlight.trim() || effectiveBusinessName;
  const highlightWords = highlightName.split(/\s+/).filter(Boolean);

  const visibleCards = about.cards
    .filter((c) => c.title.trim() || c.description.trim())
    .slice(0, 4);

  const hasBadge = Boolean(about.badgeValue.trim() || about.badgeLabel.trim());
  const rawMain = about.mainImage.trim();
  const rawSecondary = about.secondaryImage.trim();
  const showAbstractMain = isHosted && !rawMain;
  const showSecondary = !isHosted || Boolean(rawSecondary);
  const mainSrc = rawMain || '/placeholder.svg';
  const secondarySrc = rawSecondary || '/placeholder.svg';

  const paragraphs = about.description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="wrap about-us rv cv-section" id="about">
      <div className="about-us-grid">
        {/* Left: Photo Collage */}
        <div className={`collage-wrap ${!showSecondary ? 'no-overlap' : ''}`}>
          {hasBadge && (
            <div className="exp-badge">
              {about.badgeValue.trim() && (
                <strong className="tabular-nums">{about.badgeValue}</strong>
              )}
              {about.badgeLabel.trim() && <span>{about.badgeLabel}</span>}
            </div>
          )}

          <div className={`ph collage-main clip-reveal-left ${showAbstractMain ? 'is-abstract' : ''}`}>
            {showAbstractMain ? (
              <AbstractThemeGraphic variant="about" />
            ) : (
              <SiteImage
                src={mainSrc}
                alt={about.mainImageAlt || `${highlightName} primary image`}
                width={900}
                height={1020}
                loading="lazy"
              />
            )}
          </div>

          {showSecondary && (
            <div className="ph collage-overlap">
              <SiteImage
                src={secondarySrc}
                alt={about.secondaryImageAlt || `${highlightName} secondary image`}
                width={700}
                height={490}
                loading="lazy"
              />
            </div>
          )}
        </div>

        {/* Right: Copy + Highlight Cards + CTA Pill */}
        <div>
          <Eyebrow label="About Us" />
          <AnimatedHeading
            lines={
              highlightWords.length > 0
                ? [['Welcome', 'To'], highlightWords]
                : [['Welcome']]
            }
            highlightWord={highlightName}
            sectionNum="01"
            className="about-us-heading"
            headingStyle={computeBusinessHeadingStyle(highlightName)}
          />

          {paragraphs.length > 0 && (
            <div className="about-us-copy">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}

          {visibleCards.length > 0 && (
            <div className="highlight-grid">
              {visibleCards.map((item, idx) => {
                const Icon = CARD_ICONS[idx % CARD_ICONS.length];
                return (
                  <div
                    key={`${item.title}-${idx}`}
                    className="highlight-card premium-card stagger-item"
                    style={{ transitionDelay: `${60 + idx * 60}ms` }}
                  >
                    <div className="feature-tile" aria-hidden="true">
                      <Icon size={26} strokeWidth={1.75} />
                    </div>
                    <div>
                      {item.title.trim() && <h4>{item.title}</h4>}
                      {item.description.trim() && <p>{item.description}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <a className="pill" href="#quote" data-magnetic="true">
            Get A Free Quote{' '}
            <i>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </i>
          </a>
        </div>
      </div>
    </section>
  );
};
