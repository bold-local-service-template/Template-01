import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryManifestItem } from 'virtual:gallery-manifest';

interface GalleryLightboxProps {
  items: GalleryManifestItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
  returnFocusRef,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);
  const pinchStartDistRef = useRef<number | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const currentItem = isOpen && activeIndex !== null ? items[activeIndex] : null;

  const handleClose = useCallback(() => {
    setZoomScale(1);
    onClose();
    window.requestAnimationFrame(() => {
      returnFocusRef?.current?.focus();
    });
  }, [onClose, returnFocusRef]);

  const showPrev = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setZoomScale(1);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const showNext = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setZoomScale(1);
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  // Body class for hiding mobile sticky bar & locking background scroll
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('lightbox-open');
    return () => {
      document.body.classList.remove('lightbox-open');
    };
  }, [isOpen]);

  // Preload neighboring full images
  useEffect(() => {
    if (!isOpen || activeIndex === null || items.length <= 1) return;
    const prevIdx = (activeIndex - 1 + items.length) % items.length;
    const nextIdx = (activeIndex + 1) % items.length;
    [prevIdx, nextIdx].forEach((idx) => {
      const neighbor = items[idx];
      if (!neighbor) return;
      const img = new window.Image();
      img.src =
        neighbor.fullWebpSrc || neighbor.fullSrc || neighbor.webpSrc || neighbor.src;
    });
  }, [isOpen, activeIndex, items]);

  // Keep active thumbnail centered inside strip
  useEffect(() => {
    if (!isOpen || activeIndex === null || !thumbStripRef.current) return;
    const activeThumb = thumbStripRef.current.children[activeIndex] as HTMLElement | undefined;
    activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [isOpen, activeIndex]);

  // Keyboard navigation + focus trap
  useEffect(() => {
    if (!isOpen) return;

    const modalEl = modalRef.current;
    const focusables = modalEl
      ? Array.from(modalEl.querySelectorAll<HTMLElement>('button'))
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      } else if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose, showPrev, showNext]);

  if (!isOpen || !currentItem || activeIndex === null) {
    return null;
  }

  const fullWebp = currentItem.fullWebpSrc || currentItem.webpSrc;
  const fullSrc = currentItem.fullSrc || currentItem.src;

  return (
    <div
      ref={modalRef}
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Job photo lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      onTouchStart={(e) => {
        if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDistRef.current = Math.hypot(dx, dy);
          touchStartX.current = null;
          return;
        }
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 2 && pinchStartDistRef.current) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          const nextZoom = Math.min(Math.max(dist / pinchStartDistRef.current, 1), 2.5);
          setZoomScale(Number(nextZoom.toFixed(2)));
        }
      }}
      onTouchEnd={(e) => {
        if (pinchStartDistRef.current !== null && e.touches.length < 2) {
          pinchStartDistRef.current = null;
          if (zoomScale < 1.15) setZoomScale(1);
          return;
        }

        if (zoomScale === 1 && touchStartX.current !== null) {
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = endX - touchStartX.current;
          touchStartX.current = null;
          if (diff > 40) {
            showPrev();
            return;
          }
          if (diff < -40) {
            showNext();
            return;
          }
        }

        // Double-tap zoom toggle
        const now = Date.now();
        if (now - lastTapRef.current < 280) {
          setZoomScale((prev) => (prev > 1 ? 1 : 2));
        }
        lastTapRef.current = now;
      }}
    >
      <button
        type="button"
        className="lightbox-btn lightbox-close"
        onClick={handleClose}
        aria-label="Close lightbox"
      >
        <X size={22} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {items.length > 1 && (
        <button
          type="button"
          className="lightbox-btn lightbox-prev"
          onClick={showPrev}
          aria-label="Previous photo"
        >
          <ChevronLeft size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}

      <div className="lightbox-stage">
        <div className="lightbox-media-frame">
          <picture>
            {fullWebp && <source type="image/webp" srcSet={fullWebp} />}
            <img
              className="lightbox-img"
              src={fullSrc}
              alt={currentItem.alt}
              style={{ transform: `scale(${zoomScale})` }}
              onDoubleClick={() => setZoomScale((prev) => (prev > 1 ? 1 : 2))}
            />
          </picture>
        </div>

        <div className="lightbox-bar">
          <span>{currentItem.category}</span>
          <span className="tabular-nums">
            {activeIndex + 1} / {items.length}
          </span>
        </div>

        {items.length > 1 && (
          <div
            ref={thumbStripRef}
            className="lightbox-thumbs"
            role="list"
            aria-label="Photo thumbnails"
          >
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`lightbox-thumb ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => {
                  setZoomScale(1);
                  onChangeIndex(idx);
                }}
                aria-label={`Open photo ${idx + 1}: ${item.alt}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
              >
                <picture>
                  {(item.thumbWebpSrc || item.webpSrc) && (
                    <source type="image/webp" srcSet={item.thumbWebpSrc || item.webpSrc} />
                  )}
                  <img
                    src={item.thumbSrc || item.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length > 1 && (
        <button
          type="button"
          className="lightbox-btn lightbox-next"
          onClick={showNext}
          aria-label="Next photo"
        >
          <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
