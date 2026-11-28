import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Phone } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildTelHref } from '../lib/ohConfig';

interface MobileStickyBarProps {
  onQuoteClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({ onQuoteClick }) => {
  const { details } = useSiteConfig();
  const barRef = useRef<HTMLDivElement | null>(null);

  const phoneDisplay = details.header.phoneNumber.trim();
  const telHref = buildTelHref(details.header.phoneLink, phoneDisplay);
  const hasCall = Boolean(phoneDisplay && telHref);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let quoteVisible = false;
    let keyboardOpen = false;
    let lightboxOpen = document.body.classList.contains('lightbox-open');

    const syncVisibility = () => {
      bar.classList.toggle('is-hidden', quoteVisible || keyboardOpen || lightboxOpen);
    };

    const quoteSection = document.getElementById('quote');
    let observer: IntersectionObserver | null = null;

    if (quoteSection) {
      observer = new IntersectionObserver(
        (entries) => {
          quoteVisible = entries[0]?.isIntersecting ?? false;
          syncVisibility();
        },
        { threshold: 0.1 }
      );
      observer.observe(quoteSection);
    }

    const bodyObserver = new MutationObserver(() => {
      lightboxOpen = document.body.classList.contains('lightbox-open');
      syncVisibility();
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        keyboardOpen = true;
        syncVisibility();
      }
    };

    const onFocusOut = () => {
      window.setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        keyboardOpen = Boolean(active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
        syncVisibility();
      }, 120);
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    syncVisibility();

    return () => {
      observer?.disconnect();
      bodyObserver.disconnect();
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className={`mobile-sticky-bar ${!hasCall ? 'single-btn' : ''}`}
      role="region"
      aria-label="Quick contact actions"
    >
      {hasCall && (
        <a className="mobile-sticky-btn call" href={telHref}>
          <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Call Now</span>
        </a>
      )}
      <a className="mobile-sticky-btn quote" href="#quote" onClick={onQuoteClick}>
        <span>Get Quote</span>
        <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </div>
  );
};
