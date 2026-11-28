import React, { useEffect, useRef } from 'react';
import {
  Bath,
  Building2,
  Droplets,
  Flame,
  Gauge,
  Search,
  Wind,
  Wrench,
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

const TICKER_ICONS = [Flame, Gauge, Wind, Search, Droplets, Bath, Building2, Wrench];

export const ServiceTicker: React.FC = () => {
  const bandRef = useRef<HTMLDivElement | null>(null);
  const { details } = useSiteConfig();

  const items = details.ticker.items.map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const el = bandRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        el.classList.toggle('is-offscreen', !entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);

  if (items.length === 0) {
    return null;
  }

  return (
    <div ref={bandRef} className="ticker-band" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="ticker-group">
            {items.map((label, idx) => {
              const Icon = TICKER_ICONS[idx % TICKER_ICONS.length];
              return (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span className="ticker-item">
                    <Icon size={15} strokeWidth={1.75} className="ticker-icon" />
                    <span>{label}</span>
                  </span>
                  <span className="ticker-dot" />
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
