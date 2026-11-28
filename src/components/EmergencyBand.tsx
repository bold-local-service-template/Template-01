import React from 'react';
import { Phone } from 'lucide-react';
import { AnimatedHeading } from './ui/SectionHeading';

export const EmergencyBand: React.FC = () => {
  return (
    <section
      className="emergency-band rv cv-section"
      id="emergency"
      aria-label="24/7 Emergency Line"
    >
      <div className="emergency-inner">
        <div className="emergency-copy">
          <div className="emergency-status">
            <span className="pulse-dot-wrap" aria-hidden="true">
              <span className="pulse-dot-ring" />
              <span className="pulse-dot-core" />
            </span>
            <span>Emergency Line</span>
          </div>

          <AnimatedHeading
            lines={[
              ['Burst', 'Pipe?', 'Boiler', 'Down?'],
              ["We're", 'Here', '24/7.'],
            ]}
            highlightWord="24/7."
            sectionNum="04"
            onDark
            underlineColor="#dcf56e"
          />

          <p>
            Available around the clock for residential and industrial emergencies across the
            Midlands and nationwide. Speak directly with our team now.
          </p>
        </div>

        <div className="emergency-actions">
          <a className="pill tabular-nums" href="tel:+353870991415" data-magnetic="true">
            Call 087 099 1415{' '}
            <i>
              <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
            </i>
          </a>
          <a className="pill dk tabular-nums" href="tel:+353876031075" data-magnetic="true">
            Call 087 603 1075{' '}
            <i>
              <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
            </i>
          </a>
        </div>
      </div>
    </section>
  );
};
