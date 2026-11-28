import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';

export const MapSection: React.FC = () => {
  return (
    <section className="wrap map-sec rv cv-section" id="find-us">
      <Eyebrow label="Find Us" />
      <AnimatedHeading
        lines={[['Find', 'Us', 'On', 'Google', 'Maps.']]}
        highlightWord="Google"
        sectionNum="10"
      />

      <div className="map-grid">
        {/* Left: Info Card */}
        <div className="map-info-card premium-card">
          <div>
            <h3 className="map-info-title">RSM Plumbing And Heating Ltd</h3>
            <div className="map-detail-list">
              <div className="map-detail-row">
                <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Clongall, Edenderry, Co. Offaly, Ireland</span>
              </div>

              <div className="map-detail-row">
                <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
                <div className="tabular-nums">
                  <a href="tel:+353870991415" className="hover:underline">
                    087 099 1415
                  </a>
                  {' · '}
                  <a href="tel:+353876031075" className="hover:underline">
                    087 603 1075
                  </a>
                </div>
              </div>

              <div className="map-detail-row">
                <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
                <a href="mailto:info@rsmltd.ie" className="hover:underline">
                  info@rsmltd.ie
                </a>
              </div>

              <div className="map-detail-row">
                <Clock size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Hours: [CONFIRM] (24/7 emergency cover)</span>
              </div>
            </div>
          </div>

          <div className="map-actions">
            <a
              className="pill"
              href="https://www.google.com/maps/search/?api=1&query=Clongall%2C+Edenderry%2C+Co.+Offaly%2C+Ireland"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="true"
            >
              Open In Google Maps{' '}
              <i>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
              </i>
            </a>

            <a
              className="pill light-outline"
              href="https://www.google.com/maps/dir/?api=1&destination=Clongall%2C+Edenderry%2C+Co.+Offaly%2C+Ireland"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get Directions{' '}
              <i>
                <Navigation size={15} strokeWidth={1.75} aria-hidden="true" />
              </i>
            </a>
          </div>
        </div>

        {/* Right: Embedded Google Maps Frame */}
        <div className="map-frame-wrap">
          <iframe
            src="https://www.google.com/maps?q=Clongall,Edenderry,Co.+Offaly,Ireland&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="RSM Plumbing and Heating location"
          />
          <div className="map-red-tint" aria-hidden="true" />
          <div className="map-overlay-card">
            <MapPin
              size={18}
              strokeWidth={1.75}
              className="text-[#d9525a] shrink-0"
              aria-hidden="true"
            />
            <span>We Cover The Midlands And Nationwide [CONFIRM COVERAGE]</span>
          </div>
        </div>
      </div>
    </section>
  );
};
