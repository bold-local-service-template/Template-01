import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { useIsHosted, useSiteConfig } from '../context/SiteConfigContext';
import { buildMailtoHref, buildTelHref } from '../lib/ohConfig';

export const MapSection: React.FC = () => {
  const { details } = useSiteConfig();
  const isHosted = useIsHosted();
  const { findUs, businessName } = details;
  const effectiveBusinessName = businessName.trim() || 'Your business name';

  const query = findUs.mapQuery.trim();
  const encodedQuery = query ? encodeURIComponent(query) : '';
  const embedUrl = encodedQuery
    ? `https://www.google.com/maps?q=${encodedQuery}&output=embed`
    : '';
  const mapsUrl = encodedQuery
    ? `https://www.google.com/maps?q=${encodedQuery}`
    : '';
  const directionsUrl = encodedQuery
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`
    : '';

  const addressDisplay = findUs.address.trim();
  const phoneDisplay = findUs.phone.trim();
  const phoneHref = buildTelHref(undefined, phoneDisplay);
  const emailDisplay = findUs.email.trim();
  const emailHref = buildMailtoHref(emailDisplay);
  const openingHoursDisplay = findUs.openingHours.trim();

  const hasAnyContent = Boolean(
    embedUrl ||
      addressDisplay ||
      (phoneDisplay && phoneHref) ||
      (emailDisplay && emailHref) ||
      openingHoursDisplay
  );

  if (isHosted && !hasAnyContent) {
    return null;
  }

  return (
    <>
      <div className="section-divider" aria-hidden="true" />
      <section className="wrap map-sec rv cv-section" id="find-us">
        <Eyebrow label="Find Us" />
        <AnimatedHeading
          lines={[['Find', 'Us', 'On', 'Google', 'Maps.']]}
          highlightWord="Google"
          sectionNum="10"
        />

        <div className={`map-grid ${!embedUrl ? 'map-grid-no-map' : ''}`}>
          <div className="map-info-card premium-card">
            <div>
              <h3 className="map-info-title">{effectiveBusinessName}</h3>
            <div className="map-detail-list">
              {findUs.address.trim() && (
                <div className="map-detail-row">
                  <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{findUs.address.trim()}</span>
                </div>
              )}

              {phoneDisplay && phoneHref && (
                <div className="map-detail-row">
                  <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
                  <div className="tabular-nums">
                    <a href={phoneHref} className="hover:underline">
                      {phoneDisplay}
                    </a>
                  </div>
                </div>
              )}

              {emailDisplay && emailHref && (
                <div className="map-detail-row">
                  <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
                  <a href={emailHref} className="hover:underline">
                    {emailDisplay}
                  </a>
                </div>
              )}

              {findUs.openingHours.trim() && (
                <div className="map-detail-row">
                  <Clock size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{findUs.openingHours.trim()}</span>
                </div>
              )}
            </div>
          </div>

          {embedUrl && (
            <div className="map-actions">
              <a
                className="pill"
                href={mapsUrl}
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
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get Directions{' '}
                <i>
                  <Navigation size={15} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            </div>
          )}
        </div>

        {embedUrl && (
          <div className="map-frame-wrap">
            <iframe
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`${businessName.trim() || 'Business'} location map`}
            />
            <div className="map-red-tint" aria-hidden="true" />
            {findUs.address.trim() && (
              <div className="map-overlay-card">
                <MapPin
                  size={18}
                  strokeWidth={1.75}
                  style={{ color: 'var(--oh-primary)' }}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span>{findUs.address.trim()}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
    </>
  );
};
