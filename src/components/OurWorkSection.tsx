import React, { useRef, useState } from 'react';
import { ArrowUpRight, Camera } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { GalleryLightbox } from './GalleryLightbox';
import { useSiteConfig } from '../context/SiteConfigContext';

interface OurWorkSectionProps {
  onOpenOurWorks: () => void;
}

const BENTO_SLOT_CLASSES = [
  'bento-tile bento-large',
  'bento-tile bento-tall',
  'bento-tile bento-tall',
  'bento-tile bento-small',
  'bento-tile bento-small',
  'bento-tile bento-small',
  'bento-tile bento-small',
  'bento-tile bento-small',
];

export const OurWorkSection: React.FC<OurWorkSectionProps> = ({ onOpenOurWorks }) => {
  const { details } = useSiteConfig();
  const { ourWork } = details;

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedIndices, setLoadedIndices] = useState<Record<number, boolean>>({});
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>({});
  const triggerElRef = useRef<HTMLButtonElement | null>(null);

  const validPhotos = ourWork.galleryImages
    .filter((img) => img.src.trim())
    .map((img) => ({ src: img.src.trim(), alt: img.alt.trim() || 'Project photo' }));
  const featuredPhotos = validPhotos.slice(0, 8);

  if (validPhotos.length === 0) {
    return null;
  }

  const buttonLabel = ourWork.buttonLabel.trim();
  const buttonLink = ourWork.buttonLink.trim();
  const isInternalGallery = !buttonLink || buttonLink === '#/our-works';
  const isHashLink = buttonLink.startsWith('#') && !buttonLink.startsWith('#/');

  return (
    <section className="wrap work-sec rv cv-section" id="work">
      <div className="work-header-row">
        <div>
          <Eyebrow label="Our Works" />
          <AnimatedHeading
            lines={[['Our', 'Works,', 'Done', 'Properly.']]}
            highlightWord="Properly."
            sectionNum="07"
          />
          {ourWork.description.trim() && (
            <p className="work-intro">{ourWork.description}</p>
          )}
        </div>

        <div className="work-header-actions">
          {validPhotos.length > 0 && (
            <div className="work-count-chip tabular-nums">
              <Camera
                size={16}
                strokeWidth={1.75}
                style={{ color: 'var(--oh-primary)' }}
                aria-hidden="true"
              />
              <span>{validPhotos.length} Project Photos</span>
            </div>
          )}

          {buttonLabel &&
            (isInternalGallery ? (
              <button
                type="button"
                className="pill"
                data-magnetic="true"
                onClick={onOpenOurWorks}
              >
                {buttonLabel}{' '}
                <i>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </button>
            ) : (
              <a
                className="pill"
                href={buttonLink}
                target={isHashLink ? undefined : '_blank'}
                rel={isHashLink ? undefined : 'noopener noreferrer'}
                data-magnetic="true"
              >
                {buttonLabel}{' '}
                <i>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            ))}
        </div>
      </div>

      {featuredPhotos.length > 0 && (
        <div className="bento-grid">
          {featuredPhotos.map((item, idx) => {
            const slotClass = BENTO_SLOT_CLASSES[idx] || 'bento-tile bento-small';
            const isLoaded = Boolean(loadedIndices[idx]);
            return (
              <button
                key={`${item.src}-${idx}`}
                type="button"
                className={`${slotClass} stagger-item`}
                style={{ transitionDelay: `${Math.min(idx * 60, 420)}ms` }}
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
      )}

      <GalleryLightbox
        items={featuredPhotos}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
        returnFocusRef={triggerElRef}
      />
    </section>
  );
};
