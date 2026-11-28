import React, { useEffect, useRef } from 'react';
import {
  Bath,
  Building2,
  Clock,
  Droplets,
  Flame,
  Gauge,
  Search,
  Wind,
} from 'lucide-react';

const TICKER_ITEMS = [
  { label: 'Oil Boilers', Icon: Flame },
  { label: 'Gas Boilers', Icon: Gauge },
  { label: 'Heat Pumps', Icon: Wind },
  { label: 'Leak Detection', Icon: Search },
  { label: 'Power Flushing', Icon: Droplets },
  { label: 'Bathroom Renovations', Icon: Bath },
  { label: 'Commercial Plumbing', Icon: Building2 },
  { label: '24/7 Emergency', Icon: Clock },
];

export const ServiceTicker: React.FC = () => {
  const bandRef = useRef<HTMLDivElement | null>(null);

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
  }, []);

  return (
    <div ref={bandRef} className="ticker-band" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="ticker-group">
            {TICKER_ITEMS.map(({ label, Icon }, idx) => (
              <React.Fragment key={`${dup}-${idx}`}>
                <span className="ticker-item">
                  <Icon size={15} strokeWidth={1.75} className="ticker-icon" />
                  <span>{label}</span>
                </span>
                <span className="ticker-dot" />
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
