import React from 'react';
import { Phone } from 'lucide-react';
import { AnimatedHeading } from './ui/SectionHeading';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildTelHref } from '../lib/ohConfig';

export const EmergencyBand: React.FC = () => {
  const { details } = useSiteConfig();
  const { emergency } = details;

  const headingWords = emergency.heading.trim().split(/\s+/).filter(Boolean);
  const lastWord = headingWords[headingWords.length - 1] || '';

  const btn1Tel = buildTelHref(undefined, emergency.button1Phone);
  const btn2Tel = buildTelHref(undefined, emergency.button2Phone);
  const hasBtn1 = Boolean(emergency.button1Phone.trim() && btn1Tel);
  const hasBtn2 = Boolean(emergency.button2Phone.trim() && btn2Tel);

  return (
    <section
      className="emergency-band rv cv-section"
      id="emergency"
      aria-label="Urgent Contact Banner"
    >
      <div className="emergency-inner">
        <div className="emergency-copy">
          <div className="emergency-status">
            <span className="pulse-dot-wrap" aria-hidden="true">
              <span className="pulse-dot-ring" />
              <span className="pulse-dot-core" />
            </span>
            <span>Direct Contact</span>
          </div>

          {headingWords.length > 0 && (
            <AnimatedHeading
              lines={[headingWords]}
              highlightWord={lastWord}
              sectionNum="04"
              onDark
              underlineColor="#dcf56e"
            />
          )}

          {emergency.description.trim() && <p>{emergency.description}</p>}
        </div>

        {(hasBtn1 || hasBtn2) && (
          <div className="emergency-actions">
            {hasBtn1 && (
              <a className="pill tabular-nums" href={btn1Tel} data-magnetic="true">
                {emergency.button1Label.trim() || `Call ${emergency.button1Phone.trim()}`}{' '}
                <i>
                  <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            )}
            {hasBtn2 && (
              <a className="pill dk tabular-nums" href={btn2Tel} data-magnetic="true">
                {emergency.button2Label.trim() || `Call ${emergency.button2Phone.trim()}`}{' '}
                <i>
                  <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
