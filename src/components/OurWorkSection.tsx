import React, { useRef, useState } from 'react';
import { ArrowUpRight, Camera } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { GalleryLightbox } from './GalleryLightbox';
import { useGalleryManifest } from '../hooks/useGalleryManifest';

interface OurWorkSectionProps {
  onOpenOurWorks: () => void;
}

const BENTO_SLOT_CLASSES = [
  'bento-tile bento-large', // 1 large 2x2
  'bento-tile bento-tall',  // 2 tall (1x2)
  'bento-tile bento-tall',
  'bento-tile bento-small', // 5 small (1x1)
  'bento-tile bento-small',
  'bento-tile bento-small',
  'bento-tile bento-small',
  'bento-tile bento-small',
];

export const OurWorkSection: React.FC<OurWorkSectionProps> = ({ onOpenOurWorks }) => {
  const { validPhotos, featuredPhotos, markFailed } = useGalleryManifest();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});
  const triggerElRef = useRef<HTMLButtonElement | null>(null);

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
          <p className="work-intro">
            Real Jobs From Our Own Team: Boilers, Heat Pumps, Leak Detection And Pipework.
          </p>
        </div>

        <div className="work-header-actions">
          <div className="work-count-chip tabular-nums">
            <Camera size={16} strokeWidth={1.75} className="text-[#d9525a]" aria-hidden="true" />
            <span>{validPhotos.length} Real Jobs Photographed</span>
          </div>

          <button
            type="button"
            className="pill"
            data-magnetic="true"
            onClick={onOpenOurWorks}
          >
            View All Works{' '}
            <i>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </i>
          </button>
        </div>
      </div>

      {/* Bento-style mosaic of up to 8 real uploaded photos (1 large 2x2, 2 tall, 5 small) */}
      {featuredPhotos.length > 0 && (
        <div className="bento-grid">
          {featuredPhotos.map((item, idx) => {
            const slotClass = BENTO_SLOT_CLASSES[idx] || 'bento-tile bento-small';
            const isLoaded = Boolean(loadedIds[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                className={`${slotClass} stagger-item`}
                style={{ transitionDelay: `${Math.min(idx * 60, 420)}ms` }}
                onClick={(e) => {
                  triggerElRef.current = e.currentTarget;
                  setLightboxIndex(idx);
                }}
                aria-label={`View photo: ${item.alt}`}
              >
                <picture>
                  {(item.thumbWebpSrc || item.webpSrc) && (
                    <source type="image/webp" srcSet={item.thumbWebpSrc || item.webpSrc} />
                  )}
                  <img
                    src={item.thumbSrc || item.src}
                    alt={item.alt}
                    width={item.width || 800}
                    height={item.height || 1000}
                    loading="lazy"
                    decoding="async"
                    className={`gallery-img ${isLoaded ? 'is-loaded' : ''}`}
                    onLoad={() =>
                      setLoadedIds((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }))
                    }
                    onError={() => markFailed(item.id)}
                  />
                </picture>

                <div className="work-card-overlay" aria-hidden="true" />
                <div className="work-card-meta" aria-hidden="true">
                  <span className="work-card-cat">{item.category}</span>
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
