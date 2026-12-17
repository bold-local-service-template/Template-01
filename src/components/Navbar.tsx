import React, { useState } from 'react';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildTelHref } from '../lib/ohConfig';

interface NavLinkItem {
  label: string;
  href: string;
  sectionIds?: string[];
  route?: 'our-works';
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home', sectionIds: ['home'] },
  { label: 'Services', href: '#services', sectionIds: ['services', 'emergency', 'process'] },
  { label: 'About', href: '#about', sectionIds: ['about', 'built-to-last'] },
  { label: 'Our Works', href: '#/our-works', route: 'our-works' },
  { label: 'Reviews', href: '#reviews', sectionIds: ['reviews', 'work'] },
  { label: 'Contact', href: '#contact', sectionIds: ['quote', 'faq', 'find-us', 'contact'] },
];

interface NavbarProps {
  currentRoute: 'home' | 'our-works';
  onOpenOurWorks: () => void;
  onNavigateHome: (sectionHash?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onOpenOurWorks,
  onNavigateHome,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { details } = useSiteConfig();

  const phoneDisplay = details.header.phoneNumber.trim();
  const telHref = buildTelHref(details.header.phoneLink, phoneDisplay);
  const effectiveBusinessName = details.businessName.trim() || 'Your business name';
  const brandLabel = details.logoText.trim() || effectiveBusinessName;
  const hasGalleryImages = details.ourWork.galleryImages.some((img) => img.src.trim() !== '');
  const hasReviewsContent =
    details.reviews.items.some((item) => item.author.trim() && item.quote.trim()) ||
    Boolean(details.reviews.ratingScore.trim() || details.reviews.ratingCaption.trim()) ||
    details.certifications.some((label) => label.trim());

  // Keep navigation aligned with sections that ReviewsSection actually renders.
  const visibleLinks = NAV_LINKS.filter((link) => {
    if (link.route === 'our-works' && !hasGalleryImages) return false;
    if (link.label === 'Reviews' && !hasReviewsContent) return false;
    return true;
  });

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: NavLinkItem
  ) => {
    setMobileOpen(false);
    if (link.route === 'our-works') {
      e.preventDefault();
      onOpenOurWorks();
      return;
    }
    if (currentRoute === 'our-works') {
      e.preventDefault();
      onNavigateHome(link.href);
    }
  };

  const handleLogoOrQuoteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetHash: string
  ) => {
    setMobileOpen(false);
    if (currentRoute === 'our-works') {
      e.preventDefault();
      onNavigateHome(targetHash);
    }
  };

  return (
    <>
      <nav
        id="main-navbar"
        className={`main-nav ${currentRoute === 'our-works' ? 'scrolled' : ''}`}
        aria-label="Primary navigation"
      >
        <a
          className="logo-link"
          href="#home"
          aria-label={`${brandLabel} Home`}
          onClick={(e) => handleLogoOrQuoteClick(e, '#home')}
        >
          <BrandLogo
            height={52}
            variant="light"
            logoImage={details.header.logoImage}
            logoText={details.logoText}
            businessName={details.businessName}
          />
        </a>

        <div className="links">
          {visibleLinks.map((link, idx) => {
            const isOurWorksActive = currentRoute === 'our-works' && link.route === 'our-works';
            const isDefaultHomeActive = currentRoute === 'home' && idx === 0;
            return (
              <a
                key={link.href}
                href={link.href}
                data-nav-spy={link.sectionIds ? link.sectionIds.join(',') : undefined}
                className={isOurWorksActive || isDefaultHomeActive ? 'active' : undefined}
                aria-current={isOurWorksActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, link)}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {phoneDisplay && telHref && (
          <a className="nav-open-pill tabular-nums" href={telHref}>
            <span className="nav-status-dot" aria-hidden="true" />
            <Phone size={14} strokeWidth={1.75} className="text-[var(--oh-primary)]" aria-hidden="true" />
            <span>{phoneDisplay}</span>
          </a>
        )}

        <a
          className="pill"
          href="#quote"
          data-magnetic="true"
          onClick={(e) => handleLogoOrQuoteClick(e, '#quote')}
        >
          Get Quote{' '}
          <i>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </i>
        </a>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <div className="nav-progress-track" aria-hidden="true">
          <div id="nav-progress-bar" className="nav-progress-bar" />
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile Navigation">
          {visibleLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link)}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
};
