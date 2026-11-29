import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { GalleryLightbox } from './GalleryLightbox';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildTelHref } from '../lib/ohConfig';

interface OurWorksPageProps {
  onBackHome: (targetHash?: string) => void;
}

export const OurWorksPage: React.FC<OurWorksPageProps> = ({ onBackHome }) => {
  const { details } = useSiteConfig();
  const { ourWork, header } = details;

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedIndices, setLoadedIndices] = useState<Record<number, boolean>>({});
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>({});
  const triggerElRef = useRef<HTMLButtonElement | null>(null);

  const validPhotos = ourWork.galleryImages
    .filter((img) => img.src.trim())
    .map((img) => ({ src: img.src.trim(), alt: img.alt.trim() || 'Project photo' }));

  const phoneDisplay = header.phoneNumber.trim();
  const telHref = buildTelHref(header.phoneLink, phoneDisplay);

  return (
    <div className="our-works-page">
      <section className="wrap our-works-hero">
        <div className="our-works-top-actions">
          <button
            type="button"
            className="pill dk"
            data-magnetic="true"
            onClick={() => onBackHome()}
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Back To Home</span>
          </button>
        </div>

        <div className="our-works-head">
          <div>
            <Eyebrow label="Our Works" />
            <AnimatedHeading
              lines={[['All', 'Our', 'Works']]}
              highlightWord="Works"
              sectionNum="01"
              immediate
            />
            {ourWork.description.trim() && (
              <p className="work-intro">{ourWork.description}</p>
            )}
          </div>

          {validPhotos.length > 0 && (
            <div className="work-count-chip tabular-nums" aria-live="polite">
              <span>Showing {validPhotos.length} Photos</span>
            </div>
          )}
        </div>
      </section>

      <section className="wrap our-works-gallery-wrap">
        {validPhotos.length > 0 ? (
          <div className="masonry-columns">
            {validPhotos.map((item, idx) => {
              const isLoaded = Boolean(loadedIndices[idx]);

              return (
                <button
                  key={`${item.src}-${idx}`}
                  type="button"
                  className="masonry-tile is-entering"
                  style={{
                    aspectRatio: '4 / 5',
                    animationDelay: `${Math.min((idx % 12) * 35, 350)}ms`,
                  }}
                  onClick={(e) => {
                    triggerElRef.current = e.currentTarget;
                    setLightboxIndex(idx);
                  }}
                  aria-label={`View photo: ${item.alt}`}
                >
                  <img
                    src={failedIndices[idx] ? '/placeholder.svg' : item.src}
                    alt={item.alt}
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className={`gallery-img ${isLoaded ? 'is-loaded' : ''}`}
                    onLoad={() =>
                      setLoadedIndices((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }))
                    }
                    onError={() => {
                      setFailedIndices((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
                      setLoadedIndices((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
                    }}
                  />

                  <div className="work-card-overlay" aria-hidden="true" />
                  <div className="work-card-meta" aria-hidden="true">
                    <span className="work-card-cat">{item.alt}</span>
                    <span className="work-ar">
                      <ArrowUpRight size={16} strokeWidth={1.75} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="work-intro">No project photos added yet.</p>
        )}
      </section>

      <section className="our-works-cta-band">
        <div className="our-works-cta-inner">
          <div>
            <Eyebrow label="Get A Free Quote" onDark />
            <h2 className="an">Need A Similar Job? Get A Free Quote</h2>
          </div>
          <div className="our-works-cta-actions">
            {phoneDisplay && telHref && (
              <a className="pill dk tabular-nums" href={telHref} data-magnetic="true">
                {phoneDisplay}{' '}
                <i>
                  <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            )}
            <button
              type="button"
              className="pill"
              data-magnetic="true"
              onClick={() => onBackHome('#quote')}
            >
              Get A Free Quote{' '}
              <i>
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </i>
            </button>
          </div>
        </div>
      </section>

      <GalleryLightbox
        items={validPhotos}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
        returnFocusRef={triggerElRef}
      />
    </div>
  );
};
