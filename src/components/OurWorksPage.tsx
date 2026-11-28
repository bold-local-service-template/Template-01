import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { BeforeAfterCard } from './BeforeAfterCard';
import { GalleryLightbox } from './GalleryLightbox';
import { useGalleryManifest } from '../hooks/useGalleryManifest';

interface OurWorksPageProps {
  onBackHome: (targetHash?: string) => void;
}

export const OurWorksPage: React.FC<OurWorksPageProps> = ({ onBackHome }) => {
  const { validPhotos, categories, markFailed } = useGalleryManifest();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});

  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const sliderRef = useRef<HTMLSpanElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const triggerElRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeCategory !== 'All' && !categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const updateSliderPosition = useCallback(() => {
    const bar = filterBarRef.current;
    const slider = sliderRef.current;
    const activeBtn = chipRefs.current[activeCategory];
    if (!bar || !slider || !activeBtn) {
      if (slider) slider.style.opacity = '0';
      return;
    }
    const offsetLeft = activeBtn.offsetLeft;
    const scaleX = activeBtn.offsetWidth / 100;
    slider.style.opacity = '1';
    slider.style.transform = `translate3d(${offsetLeft}px, 0, 0) scaleX(${scaleX})`;
  }, [activeCategory]);

  useEffect(() => {
    updateSliderPosition();
    window.addEventListener('resize', updateSliderPosition, { passive: true });
    return () => window.removeEventListener('resize', updateSliderPosition);
  }, [updateSliderPosition, categories]);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All') return validPhotos;
    return validPhotos.filter((p) => p.category === activeCategory);
  }, [validPhotos, activeCategory]);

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
            <p className="work-intro">
              Real Jobs From Our Own Team: Boilers, Heat Pumps, Leak Detection And Pipework.
            </p>
          </div>

          <div className="work-count-chip tabular-nums" aria-live="polite">
            <span>
              Showing {filteredPhotos.length} Of {validPhotos.length}
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Category Filter Bar */}
      {categories.length > 0 && (
        <div className="sticky-filter-bar">
          <div className="wrap">
            <div
              ref={filterBarRef}
              className="work-filters"
              role="tablist"
              aria-label="Filter all works by category"
            >
              <span ref={sliderRef} className="work-filter-slider" aria-hidden="true" />
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    ref={(el) => {
                      chipRefs.current[cat] = el;
                    }}
                    className={`work-filter-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CSS Columns Masonry Gallery */}
      <section className="wrap our-works-gallery-wrap">
        {filteredPhotos.length > 0 && (
          <div className="masonry-columns">
            {filteredPhotos.map((item, idx) => {
              if (item.isBeforeAfter) {
                return (
                  <BeforeAfterCard
                    key={item.id}
                    item={item}
                    onImageError={markFailed}
                    onOpenLightbox={() => setLightboxIndex(idx)}
                  />
                );
              }

              const isLoaded = Boolean(loadedIds[item.id]);
              const aspectRatio =
                item.width && item.height ? `${item.width} / ${item.height}` : '4 / 5';

              return (
                <button
                  key={item.id}
                  type="button"
                  className="masonry-tile is-entering"
                  style={{
                    aspectRatio,
                    animationDelay: `${Math.min((idx % 12) * 35, 350)}ms`,
                  }}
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
                        setLoadedIds((prev) =>
                          prev[item.id] ? prev : { ...prev, [item.id]: true }
                        )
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
      </section>

      {/* Bottom Compact CTA Band */}
      <section className="our-works-cta-band">
        <div className="our-works-cta-inner">
          <div>
            <Eyebrow label="Get A Free Quote" onDark />
            <h2 className="an">Need A Similar Job? Get A Free Quote</h2>
          </div>
          <div className="our-works-cta-actions">
            <a className="pill dk tabular-nums" href="tel:+353870991415" data-magnetic="true">
              087 099 1415{' '}
              <i>
                <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
              </i>
            </a>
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
        items={filteredPhotos}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
        returnFocusRef={triggerElRef}
      />
    </div>
  );
};
