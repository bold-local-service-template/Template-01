import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { GalleryManifestItem } from 'virtual:gallery-manifest';

interface BeforeAfterCardProps {
  item: GalleryManifestItem;
  onImageError: (id: string) => void;
  onOpenLightbox?: () => void;
}

export const BeforeAfterCard: React.FC<BeforeAfterCardProps> = ({
  item,
  onImageError,
  onOpenLightbox,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const afterLayerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  const updateSlider = (clientX: number) => {
    const wrap = wrapRef.current;
    const afterLayer = afterLayerRef.current;
    const handle = handleRef.current;
    if (!wrap || !afterLayer || !handle) return;

    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0.04), 0.96);
    const pct = ratio * 100;

    afterLayer.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
    handle.style.left = '0px';
    handle.style.transform = `translate3d(${(ratio * rect.width).toFixed(1)}px, 0, 0)`;
  };

  const aspectRatio =
    item.width && item.height ? `${item.width} / ${item.height}` : '4 / 5';

  return (
    <div
      ref={wrapRef}
      className="masonry-tile ba-card is-entering"
      style={{ aspectRatio }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        movedRef.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateSlider(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        movedRef.current = true;
        updateSlider(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onClick={() => {
        if (!movedRef.current && onOpenLightbox) {
          onOpenLightbox();
        }
      }}
    >
      <picture>
        {item.beforeWebpSrc && <source type="image/webp" srcSet={item.beforeWebpSrc} />}
        <img
          src={item.beforeSrc || item.src}
          alt={`${item.alt} before`}
          width={item.width || 800}
          height={item.height || 1000}
          loading="lazy"
          decoding="async"
          className={`gallery-img ${loaded ? 'is-loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => onImageError(item.id)}
        />
      </picture>

      <div
        ref={afterLayerRef}
        className="ba-after-layer"
        style={{ clipPath: 'inset(0 50% 0 0)' }}
      >
        <picture>
          {item.afterWebpSrc && <source type="image/webp" srcSet={item.afterWebpSrc} />}
          <img
            src={item.afterSrc || item.src}
            alt={`${item.alt} after`}
            width={item.width || 800}
            height={item.height || 1000}
            loading="lazy"
            decoding="async"
            className={`gallery-img ${loaded ? 'is-loaded' : ''}`}
            onError={() => onImageError(item.id)}
          />
        </picture>
      </div>

      <span className="ba-tag ba-tag-before" aria-hidden="true">
        Before
      </span>
      <span className="ba-tag ba-tag-after" aria-hidden="true">
        After
      </span>

      <div ref={handleRef} className="ba-handle" aria-hidden="true">
        <span className="ba-knob">
          <MoveHorizontal size={16} strokeWidth={1.75} />
        </span>
      </div>
    </div>
  );
};
