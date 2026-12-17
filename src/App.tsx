/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUp, ArrowUpRight, Phone } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { Navbar } from './components/Navbar';
import { AboutUsSection } from './components/AboutUsSection';
import { EmergencyBand } from './components/EmergencyBand';
import { OurWorkSection } from './components/OurWorkSection';
import { OurWorksPage } from './components/OurWorksPage';
import { ReviewsSection } from './components/ReviewsSection';
import { QuotationSection } from './components/QuotationSection';
import { MapSection } from './components/MapSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { ServiceTicker } from './components/ServiceTicker';
import { VoiceExpertWidget } from './components/VoiceExpertWidget';
import { DebugPanel } from './components/DebugPanel';
import { AnimatedHeading, Eyebrow, SiteImage } from './components/ui/SectionHeading';
import { AbstractThemeGraphic } from './components/ui/AbstractThemeGraphic';
import { DEFAULT_SITE_CONFIG, type SiteConfig } from './siteConfig';
import { SiteConfigProvider } from './context/SiteConfigContext';
import {
  applyIncomingConfig,
  buildMailtoHref,
  buildTelHref,
  detectHostedTarget,
  fetchHostedPreview,
  prepareHostedConfig,
  type RejectedField,
} from './lib/ohConfig';
import { applyThemeColors } from './lib/theme';

const PROCESS_PALETTES = [
  { bg: '#f3f0ff', color: '#c58be8' },
  { bg: '#e8f6ff', color: '#3cc3ff' },
  { bg: '#fff3e4', color: '#ff8c3a' },
];

function getHeroTitleStyle(title: string): React.CSSProperties {
  const trimmed = title.trim();
  const len = trimmed.length;
  const maxWordLen = trimmed.split(/\s+/).reduce((max, w) => Math.max(max, w.length), 0);

  let desktopVw = 13.8;
  let desktopMax = 220;
  let desktopMin = 52;

  if (len > 34) {
    desktopVw = 6.1;
    desktopMax = 88;
    desktopMin = 34;
  } else if (len > 24) {
    desktopVw = 7.4;
    desktopMax = 108;
    desktopMin = 38;
  } else if (len > 15) {
    desktopVw = 9.4;
    desktopMax = 142;
    desktopMin = 44;
  } else if (len > 10) {
    desktopVw = 11.4;
    desktopMax = 178;
    desktopMin = 48;
  }

  if (maxWordLen > 14) {
    desktopVw = Math.min(desktopVw, 7.2);
    desktopMax = Math.min(desktopMax, 108);
  }

  return {
    fontSize: `clamp(${desktopMin}px, ${desktopVw}vw, ${desktopMax}px)`,
    maxWidth: '92%',
    whiteSpace: 'normal',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: 0.94,
    overflowWrap: 'break-word',
  };
}

function getRouteFromHash(): 'home' | 'our-works' {
  if (typeof window === 'undefined') return 'home';
  return window.location.hash.startsWith('#/our-works') ? 'our-works' : 'home';
}

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el && content) {
    el.setAttribute('content', content);
  }
}

export default function App() {
  const initialTarget = useMemo(() => detectHostedTarget(), []);
  const isDebugMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('debug') === '1';
  }, []);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [hostedStatus, setHostedStatus] = useState<'standard' | 'loading' | 'ok' | 'expired' | 'invalid'>(() => {
    if (initialTarget.type === 'invalid') return 'invalid';
    if (initialTarget.type === 'slug' || initialTarget.type === 'token') return 'loading';
    return 'standard';
  });

  const [debugState, setDebugState] = useState<{
    lastMessageAt: string | null;
    applied: string[];
    rejected: RejectedField[];
  }>({
    lastMessageAt: null,
    applied: [],
    rejected: [],
  });

  const [route, setRoute] = useState<'home' | 'our-works'>(getRouteFromHash);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const savedHomeScrollRef = useRef<number>(0);

  // Apply CSS theme variables immediately whenever primary color changes
  useEffect(() => {
    applyThemeColors(siteConfig.theme.colors.primary);
  }, [siteConfig.theme.colors.primary]);

  // Sync document title & meta description dynamically
  useEffect(() => {
    const title = siteConfig.details.businessName.trim() || 'Your business name';
    const desc =
      siteConfig.details.hero.description.trim() ||
      'Reliable service and quality workmanship.';
    document.title = title;
    updateMetaTag('meta[name="description"]', desc);
    updateMetaTag('meta[property="og:title"]', title);
    updateMetaTag('meta[property="og:description"]', desc);
  }, [siteConfig.details.businessName, siteConfig.details.hero.description]);

  // Hosted mode Supabase preview loader
  useEffect(() => {
    if (initialTarget.type !== 'slug' && initialTarget.type !== 'token') return;
    let cancelled = false;

    fetchHostedPreview(initialTarget).then((res) => {
      if (cancelled) return;
      if (res.status === 'ok') {
        const appliedResult = applyIncomingConfig(res.config, DEFAULT_SITE_CONFIG);
        setSiteConfig(
          isDebugMode
            ? appliedResult.config
            : prepareHostedConfig(appliedResult.config, appliedResult.applied)
        );
        setHostedStatus('ok');
      } else if (res.status === 'expired') {
        setHostedStatus('expired');
      } else {
        setHostedStatus('invalid');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [initialTarget, isDebugMode]);

  // Open Hours postMessage receiver (single message listener)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
      if (data.type !== 'OH_CONFIG' || data.version !== 1) return;

      let rawPayload: unknown = (data as { config?: unknown }).config;
      if (rawPayload === undefined) {
        const rest: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
          if (k !== 'type' && k !== 'version') {
            rest[k] = v;
          }
        }
        rawPayload = rest;
      }

      setSiteConfig((prevConfig) => {
        const result = applyIncomingConfig(rawPayload, prevConfig);
        setDebugState({
          lastMessageAt: new Date().toLocaleTimeString(),
          applied: result.applied,
          rejected: result.rejected,
        });

        try {
          window.parent.postMessage(
            {
              type: 'OH_APPLIED',
              version: 1,
              applied: result.applied,
              rejected: result.rejected,
            },
            '*'
          );
        } catch {
          // Ignore postMessage failure in restricted frames
        }

        return result.config;
      });
    };

    window.addEventListener('message', handleMessage);

    try {
      window.parent.postMessage({ type: 'OH_READY', version: 1 }, '*');
    } catch {
      // Ignore
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const runViewTransition = useCallback((update: () => void, afterDomUpdate?: () => void) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (!prefersReduced && typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(() => {
        flushSync(update);
        afterDomUpdate?.();
      });
    } else {
      flushSync(update);
      afterDomUpdate?.();
    }
  }, []);

  const openOurWorks = useCallback(() => {
    if (route === 'home') {
      savedHomeScrollRef.current = window.scrollY || window.pageYOffset;
    }
    if (window.location.hash !== '#/our-works') {
      window.history.pushState({ ohRoute: 'our-works' }, '', '#/our-works');
    }
    runViewTransition(
      () => {
        setRoute('our-works');
      },
      () => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    );
  }, [route, runViewTransition]);

  const navigateHome = useCallback(
    (targetHash?: string) => {
      const nextUrl =
        targetHash && targetHash.startsWith('#') && !targetHash.startsWith('#/')
          ? targetHash
          : window.location.pathname + window.location.search;
      window.history.pushState({ ohRoute: 'home' }, '', nextUrl);
      runViewTransition(
        () => {
          setRoute('home');
        },
        () => {
          if (targetHash && targetHash !== '#home') {
            const id = targetHash.replace(/^#/, '');
            const el = document.getElementById(id);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
              return;
            }
          }
          window.scrollTo({
            top: targetHash === '#home' ? 0 : savedHomeScrollRef.current,
            behavior: 'instant' as ScrollBehavior,
          });
        }
      );
    },
    [runViewTransition]
  );

  useEffect(() => {
    const onHashOrPop = () => {
      const next = getRouteFromHash();
      if (next === route) return;

      if (next === 'our-works') {
        savedHomeScrollRef.current = window.scrollY || window.pageYOffset;
        runViewTransition(
          () => setRoute('our-works'),
          () => {
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        );
      } else {
        runViewTransition(
          () => setRoute('home'),
          () => {
            window.scrollTo({
              top: savedHomeScrollRef.current,
              behavior: 'instant' as ScrollBehavior,
            });
          }
        );
      }
    };

    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, [route, runViewTransition]);

  useEffect(() => {
    if (route !== 'home' || hostedStatus === 'loading' || hostedStatus === 'expired' || hostedStatus === 'invalid') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add('sh');
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.08 }
    );

    const elements = document.querySelectorAll('.rv');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [route, hostedStatus, siteConfig]);

  useEffect(() => {
    if (route !== 'home' || hostedStatus === 'loading' || hostedStatus === 'expired' || hostedStatus === 'invalid') {
      return;
    }

    const stepCards = Array.from(
      document.querySelectorAll<HTMLElement>('#process [data-process-step]')
    );
    const stepDots = Array.from(
      document.querySelectorAll<HTMLElement>('#process [data-process-dot]')
    );
    if (stepCards.length === 0) return;

    const activateStep = (stepNum: string) => {
      stepCards.forEach((c) => {
        c.classList.toggle('is-active-step', c.dataset.processStep === stepNum);
      });
      stepDots.forEach((d) => {
        d.classList.toggle('is-active-step', d.dataset.processDot === stepNum);
      });
    };

    activateStep('1');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const num = (entry.target as HTMLElement).dataset.processStep;
            if (num) activateStep(num);
          }
        }
      },
      { rootMargin: '-28% 0px -38% 0px', threshold: 0.1 }
    );

    stepCards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route, hostedStatus, siteConfig.details.process.cards]);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let lastTarget: HTMLElement | null = null;
    let activeMagnet: HTMLElement | null = null;

    const processPointer = () => {
      rafId = null;
      if (!lastTarget) return;

      const card = lastTarget.closest('.premium-card') as HTMLElement | null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${lastX - rect.left}px`);
        card.style.setProperty('--my', `${lastY - rect.top}px`);
      }

      const magnet = lastTarget.closest('[data-magnetic="true"]') as HTMLElement | null;
      if (activeMagnet && activeMagnet !== magnet) {
        activeMagnet.style.setProperty('--mag-x', '0px');
        activeMagnet.style.setProperty('--mag-y', '0px');
        activeMagnet = null;
      }

      if (magnet) {
        activeMagnet = magnet;
        const rect = magnet.getBoundingClientRect();
        const relX = (lastX - rect.left) / rect.width - 0.5;
        const relY = (lastY - rect.top) / rect.height - 0.5;
        magnet.style.setProperty('--mag-x', `${(relX * 12).toFixed(1)}px`);
        magnet.style.setProperty('--mag-y', `${(relY * 12).toFixed(1)}px`);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      lastTarget = e.target as HTMLElement | null;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(processPointer);
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!activeMagnet) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (!related || !activeMagnet.contains(related)) {
        activeMagnet.style.setProperty('--mag-x', '0px');
        activeMagnet.style.setProperty('--mag-y', '0px');
        activeMagnet = null;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerout', onPointerOut);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const RING_CIRCUMFERENCE = 2 * Math.PI * 22;
    let rafId: number | null = null;
    let lastScrolled: boolean | null = null;
    let lastTopVisible: boolean | null = null;
    let lastCallVisible: boolean | null = null;
    let lastActiveIdx = -1;

    const updateAllScrollTargets = () => {
      rafId = null;
      const scrollY = window.scrollY || window.pageYOffset;
      const winHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight - winHeight;
      const docProgress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      const heroEl = document.getElementById('home');
      const heroThreshold = heroEl ? heroEl.offsetHeight - 100 : 240;
      const isScrolled = route === 'our-works' || scrollY > heroThreshold;
      const pastOneScreen = scrollY > winHeight;

      const navEl = document.getElementById('main-navbar');
      if (navEl && isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        navEl.classList.toggle('scrolled', isScrolled);
      }

      const navProgressEl = document.getElementById('nav-progress-bar');
      if (navProgressEl) {
        navProgressEl.style.transform = `scaleX(${docProgress})`;
      }

      if (route === 'home') {
        const spyLinks = document.querySelectorAll<HTMLAnchorElement>(
          '#main-navbar .links a[data-nav-spy]'
        );
        if (spyLinks.length > 0) {
          const thresholdTop = winHeight * 0.35;
          let activeIdx = 0;
          spyLinks.forEach((link, idx) => {
            const ids = (link.dataset.navSpy || '').split(',').filter(Boolean);
            for (const id of ids) {
              const sec = document.getElementById(id);
              if (sec && sec.getBoundingClientRect().top <= thresholdTop) {
                activeIdx = idx;
              }
            }
          });
          if (activeIdx !== lastActiveIdx) {
            lastActiveIdx = activeIdx;
            document
              .querySelectorAll('#main-navbar .links a')
              .forEach((a) => a.classList.remove('active'));
            spyLinks[activeIdx]?.classList.add('active');
          }
        }

        const procSec = document.getElementById('process');
        const procProgressBar = document.getElementById('proc-story-progress');
        if (procSec && procProgressBar) {
          const rect = procSec.getBoundingClientRect();
          const span = Math.max(rect.height - winHeight * 0.45, 1);
          const passed = winHeight * 0.55 - rect.top;
          const procRatio = Math.min(Math.max(passed / span, 0), 1);
          procProgressBar.style.transform = `scaleY(${procRatio})`;
        }
      } else {
        document
          .querySelectorAll('#main-navbar .links a[data-nav-spy]')
          .forEach((a) => a.classList.remove('active'));
      }

      const showBackTop = scrollY > (route === 'our-works' ? 320 : heroThreshold);
      const backToTopBtn = document.getElementById('back-to-top-btn');
      if (backToTopBtn && showBackTop !== lastTopVisible) {
        lastTopVisible = showBackTop;
        backToTopBtn.classList.toggle('is-visible', showBackTop);
      }

      const backToTopRing = document.getElementById('back-to-top-ring') as SVGCircleElement | null;
      if (backToTopRing) {
        const offset = RING_CIRCUMFERENCE * (1 - docProgress);
        backToTopRing.style.strokeDashoffset = offset.toFixed(2);
      }

      const callPill = document.getElementById('floating-call-pill');
      if (callPill && pastOneScreen !== lastCallVisible) {
        lastCallVisible = pastOneScreen;
        callPill.classList.toggle('is-visible', pastOneScreen);
      }
    };

    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateAllScrollTargets);
      }
    };

    updateAllScrollTargets();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [route, hostedStatus]);

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  if (hostedStatus === 'loading') {
    return <div className="min-h-screen bg-white" aria-busy="true" />;
  }

  if (hostedStatus === 'expired') {
    return (
      <div className="oh-hosted-state">
        <div className="oh-hosted-card">
          <h1>Preview Expired</h1>
          <p>This website preview link has expired.</p>
          <a
            href="https://openhoursstudio.digital"
            target="_blank"
            rel="noopener noreferrer"
            className="pill"
          >
            Visit Open Hours Studio
          </a>
        </div>
      </div>
    );
  }

  if (hostedStatus === 'invalid') {
    return (
      <div className="oh-hosted-state">
        <div className="oh-hosted-card">
          <h1>Link Not Found</h1>
          <p>This link is not valid.</p>
        </div>
      </div>
    );
  }

  const { details } = siteConfig;
  const isHosted = hostedStatus === 'ok' && !isDebugMode;
  const effectiveBusinessName = details.businessName.trim() || 'Your business name';
  const heroTitle = details.hero.title.trim() || effectiveBusinessName;
  const headerPhone = details.header.phoneNumber.trim();
  const headerTel = buildTelHref(details.header.phoneLink, headerPhone);

  const rawHeroImg = details.hero.image.trim();
  const showAbstractHero = !rawHeroImg;

  const builtStats = details.builtToLast.stats
    .filter((s) => s.value.trim() || s.label.trim())
    .slice(0, 3);
  const rawBuiltMain = details.builtToLast.mainImage.trim();
  const rawBuiltSecondary = details.builtToLast.secondaryImage.trim();
  const showAbstractBuiltMain = !rawBuiltMain;
  const showBuiltSecondary = Boolean(rawBuiltSecondary);

  const whatServices = details.whatWeDo.services.map((s) => s.trim()).filter(Boolean);
  const highlightServiceIdx = whatServices.length >= 4 ? 3 : Math.floor(whatServices.length / 2);
  const rawWhatImg1 = details.whatWeDo.image1.trim();
  const rawWhatImg2 = details.whatWeDo.image2.trim();
  const rawWhatImg3 = details.whatWeDo.image3.trim();
  const showAbstractWhat1 = !rawWhatImg1;
  const showWhat2 = Boolean(rawWhatImg2);
  const showWhat3 = Boolean(rawWhatImg3);

  const processCards = details.process.cards
    .filter((c) => c.title.trim() || c.description.trim())
    .slice(0, 3);

  const faqItems = details.faq.items.filter((f) => f.question.trim() || f.answer.trim());
  const faqWords = details.faq.heading.trim().split(/\s+/).filter(Boolean);
  const faqHighlight = faqWords[faqWords.length - 1] || '';
  const rawFaqImg1 = details.faq.image1.trim();
  const rawFaqImg2 = details.faq.image2.trim();
  const showFaqImg1 = Boolean(rawFaqImg1);
  const showFaqImg2 = Boolean(rawFaqImg2);

  const hasGalleryImages = details.ourWork.galleryImages.some((img) => img.src.trim() !== '');
  const showOurWorksLink = hasGalleryImages;
  const showReviewsLink =
    details.reviews.items.some((item) => item.author.trim() && item.quote.trim()) ||
    Boolean(details.reviews.ratingScore.trim() || details.reviews.ratingCaption.trim()) ||
    details.certifications.some((label) => label.trim());

  const closingHighlight = details.footer.closingHighlight.trim() || 'services';
  const closingWords = closingHighlight.split(/\s+/).filter(Boolean);

  const footerPhone = isHosted
    ? details.footer.contactPhone.trim()
    : details.footer.contactPhone.trim() || headerPhone;
  const footerPhoneHref = buildTelHref(undefined, footerPhone);
  const footerEmail = details.footer.contactEmail.trim();
  const footerEmailHref = buildMailtoHref(footerEmail);

  const hasServiceAreaCol = Boolean(details.footer.serviceArea.trim());
  const hasAboutCol = Boolean(details.footer.about.trim());
  const hasContactCol = Boolean(
    (footerEmail && footerEmailHref) || (footerPhone && footerPhoneHref)
  );
  const visibleFooterCols = [hasServiceAreaCol, hasAboutCol, hasContactCol].filter(Boolean).length;

  return (
    <SiteConfigProvider config={siteConfig} isHosted={isHosted}>
      <div className="min-h-screen bg-white text-[#141414] antialiased">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>

        <Navbar
          currentRoute={route}
          onOpenOurWorks={openOurWorks}
          onNavigateHome={navigateHome}
        />

        {route === 'our-works' ? (
          <main id="main-content" className="route-page-fade">
            <OurWorksPage onBackHome={navigateHome} />
          </main>
        ) : (
          <main id="main-content" className="route-page-fade">
            {/* HERO SECTION */}
            <header className="hero" id="home">
              <div className="tag">
                {details.hero.description}
                <br />
                <a className="pill" href="#services" data-magnetic="true">
                  Explore our services{' '}
                  <i>
                    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </i>
                </a>
              </div>

              <div className={`ph photo ${showAbstractHero ? 'is-abstract' : ''}`}>
                {showAbstractHero ? (
                  <AbstractThemeGraphic variant="hero" />
                ) : (
                  <SiteImage
                    src={rawHeroImg || '/placeholder.svg'}
                    alt={details.hero.imageAlt || heroTitle}
                    width={1200}
                    height={1500}
                    loading="eager"
                  />
                )}
              </div>

              <h1 className="an" style={getHeroTitleStyle(heroTitle)}>
                <span className="hero-title-line">{heroTitle}</span>
              </h1>

              {headerPhone && headerTel && (
                <a className="badge tabular-nums" href={headerTel}>
                  {headerPhone}{' '}
                  <i>
                    <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                  </i>
                </a>
              )}
            </header>

            {/* TRUST TICKER UNDER HERO */}
            <ServiceTicker />

            {/* 1) ABOUT US */}
            <AboutUsSection />

            <div className="section-divider" aria-hidden="true" />

            {/* BUILT TO LAST */}
            <section
              className={`wrap about rv cv-section ${!showBuiltSecondary ? 'no-secondary' : ''}`}
              id="built-to-last"
            >
              <div className="about-head">
                <Eyebrow label="Craftsmanship" />
                <AnimatedHeading
                  lines={[['Built', 'to'], ['last.']]}
                  highlightWord="last."
                  sectionNum="02"
                />
              </div>

              <div className={`ph main clip-reveal-left ${showAbstractBuiltMain ? 'is-abstract' : ''}`}>
                {showAbstractBuiltMain ? (
                  <AbstractThemeGraphic variant="crafted" />
                ) : (
                  <SiteImage
                    src={rawBuiltMain || '/placeholder.svg'}
                    alt={details.builtToLast.mainImageAlt || 'Craftsmanship showcase photo'}
                    width={800}
                    height={1000}
                    loading="lazy"
                  />
                )}
              </div>

              {showBuiltSecondary && (
                <div className="ph sm">
                  <SiteImage
                    src={rawBuiltSecondary || '/placeholder.svg'}
                    alt={details.builtToLast.secondaryImageAlt || 'Equipment showcase photo'}
                    width={600}
                    height={420}
                    loading="lazy"
                  />
                </div>
              )}

              {details.builtToLast.description.trim() && (
                <p className="txt">{details.builtToLast.description}</p>
              )}

              {builtStats.map((stat, idx) => (
                <div key={`${stat.label}-${idx}`} className={`stat s${idx + 1}`}>
                  <b className="tabular-nums">{stat.value}</b>
                  {stat.label.trim() && <small>{stat.label}</small>}
                </div>
              ))}
            </section>

            {/* WHAT WE DO */}
            <div className="panel-glow-wrap cv-section">
              <section className="panel rv" id="services">
                <div className="head">
                  <div>
                    <Eyebrow label="Our Services" />
                    <AnimatedHeading
                      lines={[['What', 'we', 'do']]}
                      highlightWord="do"
                      sectionNum="03"
                    />
                  </div>
                  {details.whatWeDo.description.trim() && (
                    <p>{details.whatWeDo.description}</p>
                  )}
                </div>

                {whatServices.length > 0 && (
                  <div className="svc">
                    {whatServices.map((serviceName, idx) => (
                      <div
                        key={`${serviceName}-${idx}`}
                        className="stagger-item"
                        style={{ transitionDelay: `${60 + idx * 60}ms` }}
                      >
                        {idx === highlightServiceIdx ? (
                          <span className="hot">{serviceName}</span>
                        ) : (
                          serviceName
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className={`ph fl f1 ${showAbstractWhat1 ? 'is-abstract' : ''}`}>
                  {showAbstractWhat1 ? (
                    <AbstractThemeGraphic variant="service" />
                  ) : (
                    <SiteImage
                      src={rawWhatImg1 || '/placeholder.svg'}
                      alt={details.whatWeDo.image1Alt || 'Service detail photo one'}
                      width={600}
                      height={420}
                      loading="lazy"
                    />
                  )}
                </div>

                {showWhat2 && (
                  <div className="ph fl f2">
                    <SiteImage
                      src={rawWhatImg2 || '/placeholder.svg'}
                      alt={details.whatWeDo.image2Alt || 'Service detail photo two'}
                      width={600}
                      height={560}
                      loading="lazy"
                    />
                  </div>
                )}

                {showWhat3 && (
                  <div className="ph fl f3">
                    <SiteImage
                      src={rawWhatImg3 || '/placeholder.svg'}
                      alt={details.whatWeDo.image3Alt || 'Service detail photo three'}
                      width={600}
                      height={420}
                      loading="lazy"
                    />
                  </div>
                )}
              </section>
            </div>

            {/* 2) EMERGENCY / DIRECT CONTACT BAND */}
            <EmergencyBand />

            {/* OUR PROCESS */}
            {processCards.length > 0 && (
              <section className="wrap proc rv cv-section" id="process">
                <div className="proc-story">
                  <div className="proc-sticky-col">
                    <div className="proc-head">
                      <Eyebrow label="How It Works" />
                      <AnimatedHeading
                        lines={[['Our', 'Process']]}
                        highlightWord="Process"
                        sectionNum="05"
                      />
                      <p className="proc-lead">
                        Clear communication from first assessment to final handover, with no
                        surprises along the way.
                      </p>
                    </div>

                    <div className="proc-progress-wrap" aria-hidden="true">
                      <div className="proc-progress-track">
                        <div id="proc-story-progress" className="proc-progress-bar" />
                      </div>
                      <div className="proc-step-dots">
                        {processCards.map((card, idx) => {
                          const stepNum = idx + 1;
                          return (
                            <div
                              key={`${card.title}-${stepNum}`}
                              data-process-dot={stepNum}
                              className={`proc-step-dot ${stepNum === 1 ? 'is-active-step' : ''}`}
                            >
                              <span className="tabular-nums">
                                {String(stepNum).padStart(2, '0')}
                              </span>
                              <span>{card.title}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="cards proc-steps-col">
                    {processCards.map((card, idx) => {
                      const stepNum = idx + 1;
                      const palette = PROCESS_PALETTES[idx % PROCESS_PALETTES.length];
                      const rawCardImg = card.image.trim();
                      const showCardImg = Boolean(rawCardImg);
                      return (
                        <div
                          key={`${card.title}-${stepNum}`}
                          data-process-step={stepNum}
                          className={`pc premium-card stagger-item ${
                            stepNum === 1 ? 'is-active-step' : ''
                          } ${!showCardImg ? 'pc-no-image' : ''}`}
                          style={{ background: palette.bg, transitionDelay: `${idx * 60}ms` }}
                        >
                          <div
                            className="n tabular-nums"
                            style={{ color: palette.color }}
                          >
                            {String(stepNum).padStart(2, '0')}
                          </div>
                          {showCardImg && (
                            <div className="ph">
                              <SiteImage
                                src={rawCardImg || '/placeholder.svg'}
                                alt={card.imageAlt || card.title || `Process step ${stepNum}`}
                                width={600}
                                height={480}
                                loading="lazy"
                              />
                              <span className="ar" aria-hidden="true">
                                <ArrowUpRight size={16} strokeWidth={1.75} />
                              </span>
                            </div>
                          )}
                          <div className="pc-copy">
                            {card.title.trim() && <h3 className="an">{card.title}</h3>}
                            {card.description.trim() && (
                              <p className="pc-desc">{card.description}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* 3) SOCIAL PROOF */}
            <ReviewsSection />

            {/* OUR WORKS */}
            <OurWorkSection onOpenOurWorks={openOurWorks} />

            {/* 4) FREE QUOTATION */}
            <QuotationSection />

            {/* FAQ SECTION */}
            <section className="wrap faq rv cv-section" id="faq">
              <div className={`l ${!showFaqImg1 ? 'no-faq-img' : ''}`}>
                <div>
                  <Eyebrow label="FAQ" />
                  {faqWords.length > 0 && (
                    <AnimatedHeading
                      lines={[faqWords]}
                      highlightWord={faqHighlight}
                      sectionNum="09"
                    />
                  )}
                  {details.faq.description.trim() && (
                    <p className="s">{details.faq.description}</p>
                  )}
                </div>
                {showFaqImg1 && (
                  <div className="ph">
                    <SiteImage
                      src={rawFaqImg1 || '/placeholder.svg'}
                      alt={details.faq.image1Alt || 'FAQ detail photo one'}
                      width={600}
                      height={550}
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              <div className="r">
                {showFaqImg2 && (
                  <div className="ph">
                    <SiteImage
                      src={rawFaqImg2 || '/placeholder.svg'}
                      alt={details.faq.image2Alt || 'FAQ detail photo two'}
                      width={600}
                      height={340}
                      loading="lazy"
                    />
                  </div>
                )}

                {faqItems.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={`${item.question}-${idx}`}
                      className={`q ${isOpen ? 'open' : ''}`}
                      onClick={() => toggleFaq(idx)}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isOpen}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleFaq(idx);
                        }
                      }}
                    >
                      <h4>
                        {item.question}
                        <span className="pm" aria-hidden="true">
                          <span className="pm-bar h" />
                          <span className="pm-bar v" />
                        </span>
                      </h4>
                      <div className="q-body">
                        <div className="q-body-inner">{item.answer}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 5) FIND US ON GOOGLE MAPS */}
            <MapSection />

            {/* CTA + FOOTER SECTION */}
            <footer className="cta rv cv-section" id="contact">
              <div className="top">
                <div>
                  <Eyebrow label="Get In Touch" onDark />
                  <AnimatedHeading
                    lines={[
                      ['Reliable', 'quality'],
                      ['and', 'trusted', ...closingWords],
                    ]}
                    highlightWord={closingHighlight}
                    sectionNum="11"
                    onDark
                    underlineColor="#dcf56e"
                  />
                </div>
                <div className="bt">
                  <a className="pill" href="#services" data-magnetic="true">
                    Explore our services{' '}
                    <i>
                      <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </i>
                  </a>
                  {headerPhone && headerTel && (
                    <a className="pill dk tabular-nums" href={headerTel} data-magnetic="true">
                      {headerPhone}{' '}
                      <i>
                        <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                      </i>
                    </a>
                  )}
                </div>
              </div>

              {visibleFooterCols > 0 && (
                <div className={`cols cols-${visibleFooterCols}`}>
                  {hasServiceAreaCol && (
                    <div>
                      <h5>SERVICE AREA</h5>
                      {details.footer.serviceArea}
                    </div>
                  )}
                  {hasAboutCol && (
                    <div>
                      <h5>ABOUT</h5>
                      {details.footer.about}
                    </div>
                  )}
                  {hasContactCol && (
                    <div>
                      <h5>CONTACT</h5>
                      {footerEmail && footerEmailHref && (
                        <>
                          <a href={footerEmailHref}>{footerEmail}</a>
                          <br />
                        </>
                      )}
                      {footerPhone && footerPhoneHref && (
                        <a href={footerPhoneHref} className="tabular-nums">
                          {footerPhone}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="foot">
                <a
                  className="logo-link"
                  href="#home"
                  aria-label={`${effectiveBusinessName} Home`}
                >
                  <BrandLogo
                    variant="footer"
                    height={48}
                    logoImage={details.footer.logoImage}
                    logoText={details.logoText}
                    businessName={details.businessName}
                  />
                </a>
                <div className="foot-links">
                  <a href="#home">Home</a>
                  <a href="#services">Services</a>
                  <a href="#about">About</a>
                  {showOurWorksLink && (
                    <a
                      href="#/our-works"
                      onClick={(e) => {
                        e.preventDefault();
                        openOurWorks();
                      }}
                    >
                      Our Works
                    </a>
                  )}
                  {showReviewsLink && <a href="#reviews">Reviews</a>}
                  <a href="#contact">Contact</a>
                </div>
                <span className="foot-copy">
                  © {new Date().getFullYear()} {effectiveBusinessName}
                </span>
              </div>
            </footer>
          </main>
        )}

        {details.meta.showConceptNotice && details.meta.conceptNotice.trim() && (
          <div className="concept-notice" role="note">
            {details.meta.conceptNotice.trim()}
          </div>
        )}

        <MobileStickyBar
          onQuoteClick={(e) => {
            if (route === 'our-works') {
              e.preventDefault();
              navigateHome('#quote');
            }
          }}
        />

        {headerPhone && headerTel && (
          <a
            id="floating-call-pill"
            className="floating-call-pill tabular-nums"
            href={headerTel}
            aria-label={`Call ${headerPhone}`}
          >
            <span className="floating-call-dot" aria-hidden="true">
              <Phone size={15} strokeWidth={1.75} />
            </span>
            <span>Call {headerPhone}</span>
          </a>
        )}

        <button
          id="back-to-top-btn"
          type="button"
          className="back-to-top"
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          <svg className="back-to-top-svg" viewBox="0 0 50 50" aria-hidden="true">
            <circle
              cx="25"
              cy="25"
              r="22"
              fill="none"
              stroke="rgba(20, 20, 20, 0.08)"
              strokeWidth="2.5"
            />
            <circle
              id="back-to-top-ring"
              cx="25"
              cy="25"
              r="22"
              fill="none"
              stroke="var(--oh-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="138.23"
              strokeDashoffset="138.23"
            />
          </svg>
          <ArrowUp size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <VoiceExpertWidget />

        {isDebugMode && (
          <DebugPanel
            lastMessageAt={debugState.lastMessageAt}
            applied={debugState.applied}
            rejected={debugState.rejected}
            config={siteConfig}
          />
        )}
      </div>
    </SiteConfigProvider>
  );
}
