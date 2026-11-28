/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUp, ArrowUpRight, Phone } from 'lucide-react';
import { RSMLogo } from './components/RSMLogo';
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
import { AnimatedHeading, Eyebrow, SiteImage } from './components/ui/SectionHeading';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: 1,
    question: 'How quickly can you respond to an emergency?',
    answer:
      'We cover emergencies on a 24/7 basis. Call 087 099 1415 or 087 603 1075 and we will get help to you as fast as we can.',
  },
  {
    id: 2,
    question: 'Which areas do you cover?',
    answer:
      'We are based in Clongall, Edenderry, Co. Offaly, work across the Midlands and cover areas nationwide [CONFIRM COVERAGE].',
  },
  {
    id: 3,
    question: 'Do you install heat pumps?',
    answer:
      'Yes. Heat pump installation and retrofit are part of our renewable energy work for new builds and existing homes.',
  },
  {
    id: 4,
    question: 'What does a free quotation involve?',
    answer:
      'Send us your details through the quote form or call us, and we will come back to you with a clear quotation [CONFIRM PROCESS].',
  },
  {
    id: 5,
    question: 'Do you handle full bathroom renovations?',
    answer:
      'Yes. That includes strip-out, waste removal, tiling, wiring and fitting, with a trusted team of trades and sanitaryware supplied to suit you.',
  },
];

const PROCESS_CARDS = [
  {
    num: 1,
    bg: '#f3f0ff',
    color: '#c58be8',
    titleLine1: 'Survey &',
    titleLine2: 'Assessment',
    desc: 'On-site inspection and diagnostics so we understand the system properly before quoting.',
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80',
    alt: 'Plumber inspecting pipework and diagnostics',
    dataImg: 'plumber inspecting pipework and checking for leaks with a thermal camera',
    dataKw: 'leak detection thermal camera plumber',
  },
  {
    num: 2,
    bg: '#e8f6ff',
    color: '#3cc3ff',
    titleLine1: 'Clear Quote',
    titleLine2: '& Plan',
    desc: 'Straightforward scope, quality products at a fair price, scheduled to suit your timeframe.',
    img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
    alt: 'Tradesman going through a written quote on clipboard',
    dataImg: 'tradesman going through a written quote on a clipboard with a homeowner',
    dataKw: 'contractor quote clipboard homeowner',
  },
  {
    num: 3,
    bg: '#fff3e4',
    color: '#ff8c3a',
    titleLine1: 'Professional',
    titleLine2: 'Installation',
    desc: 'Neat workmanship from start to finish, tested thoroughly and left clean and tidy.',
    img: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=600&q=80',
    alt: 'Plumber installing underfloor heating manifold and pipes',
    dataImg: 'plumber installing an underfloor heating manifold',
    dataKw: 'underfloor heating manifold installation',
  },
];

function animateCountUp(el: HTMLElement) {
  const target = parseInt(el.dataset.count || '0', 10);
  if (!target || el.dataset.counted === 'true') return;
  el.dataset.counted = 'true';

  const padLen = parseInt(el.dataset.pad || '0', 10);
  const suffix = el.dataset.suffix || '';
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    el.textContent = String(target).padStart(padLen, '0') + suffix;
    return;
  }

  const duration = 700;
  const start = performance.now();

  const step = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = Math.max(1, Math.round(eased * target));
    el.textContent = String(current).padStart(padLen, '0') + suffix;
    if (t < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = String(target).padStart(padLen, '0') + suffix;
    }
  };

  window.requestAnimationFrame(step);
}

function getRouteFromHash(): 'home' | 'our-works' {
  if (typeof window === 'undefined') return 'home';
  return window.location.hash.startsWith('#/our-works') ? 'our-works' : 'home';
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'our-works'>(getRouteFromHash);
  const [openFaq, setOpenFaq] = useState<number | null>(1);
  const savedHomeScrollRef = useRef<number>(0);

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
      window.history.pushState({ rsmRoute: 'our-works' }, '', '#/our-works');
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
      window.history.pushState({ rsmRoute: 'home' }, '', nextUrl);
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

  // Sync browser back / forward button across #/our-works <-> home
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

  // IntersectionObserver for section reveals & count-ups (unobserve after triggering)
  useEffect(() => {
    if (route !== 'home') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add('sh');
            target.querySelectorAll<HTMLElement>('[data-count]').forEach(animateCountUp);
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.08 }
    );

    const elements = document.querySelectorAll('.rv');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [route]);

  // IntersectionObserver for Our Process scroll storytelling steps (desktop, zero React state)
  useEffect(() => {
    if (route !== 'home') return;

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
  }, [route]);

  // Single rAF-throttled delegated pointermove listener for card spotlight & magnetic pills (desktop pointer:fine only)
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

  // Single shared rAF-throttled passive scroll handler across the entire app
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

      // Scroll-spy active link on homepage (viewport-relative to handle position:relative wrappers cleanly)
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

        // Our Process vertical progress line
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

      // Floating Back To Top button + SVG ring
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

      // Floating desktop Call pill after one screen of scroll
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
  }, [route]);

  const toggleFaq = (id: number) => {
    setOpenFaq((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[#141414] antialiased">
      {/* SKIP TO CONTENT */}
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* FLOATING NAVBAR */}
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
              Keeping your home warm, safe and running smoothly, from boilers and heat pumps to
              leaks and bathrooms. Over 10 years of experience, 24/7 emergency cover.
              <br />
              <a className="pill" href="#services" data-magnetic="true">
                Explore our services{' '}
                <i>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </i>
              </a>
            </div>

            {/* Real verified photo: Heating engineer servicing wall-hung boiler */}
            <div
              className="ph photo"
              data-img="heating engineer in work clothes fitting or servicing a wall-hung boiler, close-up, natural light"
              data-kw="heating engineer boiler installation"
            >
              <SiteImage
                src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80"
                alt="Heating engineer fitting and servicing boiler"
                width={1200}
                height={1500}
                loading="eager"
              />
            </div>

            <h1 className="an">
              <span className="hero-title-line">RSM Plumbing</span>
            </h1>

            <a className="badge tabular-nums" href="tel:+353870991415">
              087 099 1415{' '}
              <i>
                <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
              </i>
            </a>
          </header>

          {/* TRUST TICKER UNDER HERO */}
          <ServiceTicker />

          {/* 1) ABOUT US */}
          <AboutUsSection />

          <div className="section-divider" aria-hidden="true" />

          {/* BUILT TO LAST */}
          <section className="wrap about rv cv-section" id="built-to-last">
            <div className="about-head">
              <Eyebrow label="Craftsmanship" />
              <AnimatedHeading
                lines={[['Built', 'to'], ['last.']]}
                highlightWord="last."
                sectionNum="02"
              />
            </div>

            {/* Main Photo: Plumber installing radiator / pipework (clip-path reveal) */}
            <div
              className="ph main clip-reveal-left"
              data-img="plumber installing a radiator or pipework in a home"
              data-kw="plumber installing radiator"
            >
              <SiteImage
                src="https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80"
                alt="Copper heating pipes and pipework in a home"
                width={800}
                height={1000}
                loading="lazy"
              />
            </div>

            {/* Small Photo: Air source heat pump outdoor unit */}
            <div
              className="ph sm"
              data-img="air source heat pump outdoor unit on a house exterior"
              data-kw="air source heat pump house"
            >
              <SiteImage
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
                alt="Air source heat pump outdoor unit on a house exterior"
                width={600}
                height={420}
                loading="lazy"
              />
            </div>

            <p className="txt">
              From emergency leaks to full heat pump and bathroom installations, we deliver plumbing
              and heating work built to perform, backed by a team that shows up and stands behind the
              work.
            </p>

            <div className="stat s1">
              <b className="tabular-nums" data-count="10" data-suffix="+">
                10+
              </b>
              <small>Years of Experience</small>
            </div>
            <div className="stat s2">
              {/* DUMMY NUMBER: replace with real data before launch */}
              <b className="tabular-nums" data-dummy="true" data-count="350" data-suffix="+">
                350+
              </b>
              <small>Projects Completed</small>
            </div>
            <div className="stat s3">
              <b className="tabular-nums">24/7</b>
              <small>Emergency Cover</small>
            </div>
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
                <p>
                  Every job, from a single leak to a full heat pump or commercial system, handled by
                  the same team from start to finish.
                </p>
              </div>

              <div className="svc">
                <div className="stagger-item" style={{ transitionDelay: '60ms' }}>
                  Oil &amp; Gas Boilers
                </div>
                <div className="stagger-item" style={{ transitionDelay: '120ms' }}>
                  General Plumbing
                </div>
                <div className="stagger-item" style={{ transitionDelay: '180ms' }}>
                  Leak Detection
                </div>
                <div className="stagger-item" style={{ transitionDelay: '240ms' }}>
                  <span className="hot">Heat Pump Installation</span>
                </div>
                <div className="stagger-item" style={{ transitionDelay: '300ms' }}>
                  Power Flushing
                </div>
                <div className="stagger-item" style={{ transitionDelay: '360ms' }}>
                  Bathroom Renovations
                </div>
              </div>

              {/* Floating Photo 1 */}
              <div
                className="ph fl f1"
                data-img="plumber tightening a pipe fitting with a wrench, close-up"
                data-kw="plumber pipe wrench close up"
              >
                <SiteImage
                  src="https://images.unsplash.com/photo-1521207418485-99c705420785?auto=format&fit=crop&w=600&q=80"
                  alt="Plumber tightening a pipe fitting with a wrench"
                  width={600}
                  height={420}
                  loading="lazy"
                />
              </div>

              {/* Floating Photo 2 */}
              <div
                className="ph fl f2"
                data-img="engineer servicing an oil or gas boiler"
                data-kw="boiler service engineer"
              >
                <SiteImage
                  src="https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=600&q=80"
                  alt="Engineer servicing an oil or gas boiler"
                  width={600}
                  height={560}
                  loading="lazy"
                />
              </div>

              {/* Floating Photo 3 */}
              <div
                className="ph fl f3"
                data-img="modern bathroom renovation with tiled walk-in shower"
                data-kw="bathroom renovation tiles shower"
              >
                <SiteImage
                  src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
                  alt="Modern bathroom renovation with tiled walk-in shower"
                  width={600}
                  height={420}
                  loading="lazy"
                />
              </div>
            </section>
          </div>

          {/* 2) 24/7 EMERGENCY BAND */}
          <EmergencyBand />

          {/* OUR PROCESS (Desktop sticky scroll storytelling / Mobile card layout) */}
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
                    Clear communication from first assessment to final handover, with no surprises
                    along the way.
                  </p>
                </div>

                {/* Vertical Storytelling Progress Track (desktop) */}
                <div className="proc-progress-wrap" aria-hidden="true">
                  <div className="proc-progress-track">
                    <div id="proc-story-progress" className="proc-progress-bar" />
                  </div>
                  <div className="proc-step-dots">
                    {PROCESS_CARDS.map((card) => (
                      <div
                        key={card.num}
                        data-process-dot={card.num}
                        className={`proc-step-dot ${card.num === 1 ? 'is-active-step' : ''}`}
                      >
                        <span className="tabular-nums">
                          {String(card.num).padStart(2, '0')}
                        </span>
                        <span>
                          {card.titleLine1} {card.titleLine2}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="cards proc-steps-col">
                {PROCESS_CARDS.map((card, idx) => (
                  <div
                    key={card.num}
                    data-process-step={card.num}
                    className={`pc premium-card stagger-item ${
                      card.num === 1 ? 'is-active-step' : ''
                    }`}
                    style={{ background: card.bg, transitionDelay: `${idx * 60}ms` }}
                  >
                    <div
                      className="n tabular-nums"
                      style={{ color: card.color }}
                      data-count={card.num}
                      data-pad="2"
                    >
                      {String(card.num).padStart(2, '0')}
                    </div>
                    <div className="ph" data-img={card.dataImg} data-kw={card.dataKw}>
                      <SiteImage
                        src={card.img}
                        alt={card.alt}
                        width={600}
                        height={480}
                        loading="lazy"
                      />
                      <span className="ar" aria-hidden="true">
                        <ArrowUpRight size={16} strokeWidth={1.75} />
                      </span>
                    </div>
                    <div className="pc-copy">
                      <h3 className="an">
                        {card.titleLine1}
                        <br />
                        {card.titleLine2}
                      </h3>
                      <p className="pc-desc">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3) SOCIAL PROOF */}
          <ReviewsSection />

          {/* OUR WORKS (8-tile Bento Mosaic + View All Works -> #/our-works) */}
          <OurWorkSection onOpenOurWorks={openOurWorks} />

          {/* 4) FREE QUOTATION */}
          <QuotationSection />

          {/* FAQ SECTION */}
          <section className="wrap faq rv cv-section" id="faq">
            <div className="l">
              <div>
                <Eyebrow label="FAQ" />
                <AnimatedHeading
                  lines={[['Questions,'], ['answered.']]}
                  highlightWord="answered."
                  sectionNum="09"
                />
                <p className="s">
                  Still not sure? Reach out and we’ll walk you through it. No pressure, no
                  obligation.
                </p>
              </div>
              {/* FAQ Left Photo: Plumber working under sink */}
              <div
                className="ph"
                data-img="plumber working under a kitchen sink"
                data-kw="plumber under sink"
              >
                <SiteImage
                  src="https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80"
                  alt="Plumber working under kitchen sink"
                  width={600}
                  height={550}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="r">
              {/* FAQ Right Photo: Radiator and heating pipes */}
              <div
                className="ph"
                data-img="radiator and heating pipes close-up"
                data-kw="heating radiator pipes"
              >
                <SiteImage
                  src="https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
                  alt="Radiator and heating pipes close-up"
                  width={600}
                  height={340}
                  loading="lazy"
                />
              </div>

              {/* Accordion Questions */}
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div
                    key={item.id}
                    className={`q ${isOpen ? 'open' : ''}`}
                    onClick={() => toggleFaq(item.id)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFaq(item.id);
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

          <div className="section-divider" aria-hidden="true" />

          {/* 5) FIND US ON GOOGLE MAPS */}
          <MapSection />

          {/* CTA + FOOTER SECTION */}
          <footer className="cta rv cv-section" id="contact">
            <div className="top">
              <div>
                <Eyebrow label="Get In Touch" onDark />
                <AnimatedHeading
                  lines={[
                    ['Complete', 'plumbing'],
                    ['and', 'heating', 'services'],
                  ]}
                  highlightWord="services"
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
                <a className="pill dk tabular-nums" href="tel:+353870991415" data-magnetic="true">
                  087 099 1415{' '}
                  <i>
                    <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                  </i>
                </a>
              </div>
            </div>

            <div className="cols">
              <div>
                <h5>SERVICE AREA</h5>
                Based in Clongall, Edenderry, Co. Offaly. Serving the Midlands and surrounding areas
                [CONFIRM COVERAGE].
              </div>
              <div>
                <h5>ABOUT</h5>
                RSM Plumbing and Heating Ltd provides oil and gas boiler work, heat pumps, leak
                detection, power flushing, bathroom renovations and commercial plumbing.
              </div>
              <div>
                <h5>CONTACT</h5>
                <a href="mailto:info@rsmltd.ie">info@rsmltd.ie</a>
                <br />
                <a href="tel:+353870991415" className="tabular-nums">
                  087 099 1415
                </a>
                <br />
                <a href="tel:+353876031075" className="tabular-nums">
                  087 603 1075
                </a>
              </div>
            </div>

            <div className="foot">
              <a className="logo-link" href="#home" aria-label="RSM Plumbing and Heating Home">
                <RSMLogo variant="footer" height={48} />
              </a>
              <div className="foot-links">
                <a href="#home">Home</a>
                <a href="#services">Services</a>
                <a href="#about">About</a>
                <a
                  href="#/our-works"
                  onClick={(e) => {
                    e.preventDefault();
                    openOurWorks();
                  }}
                >
                  Our Works
                </a>
                <a href="#reviews">Reviews</a>
                <a href="#contact">Contact</a>
              </div>
              <span className="foot-copy">© 2026 RSM Plumbing and Heating Ltd</span>
            </div>
          </footer>
        </main>
      )}

      {/* MOBILE STICKY BOTTOM BAR */}
      <MobileStickyBar
        onQuoteClick={(e) => {
          if (route === 'our-works') {
            e.preventDefault();
            navigateHome('#quote');
          }
        }}
      />

      {/* FLOATING DESKTOP CALL PILL (visible after one screen of scroll) */}
      <a
        id="floating-call-pill"
        className="floating-call-pill tabular-nums"
        href="tel:+353870991415"
        aria-label="Call 087 099 1415"
      >
        <span className="floating-call-dot" aria-hidden="true">
          <Phone size={15} strokeWidth={1.75} />
        </span>
        <span>Call 087 099 1415</span>
      </a>

      {/* BACK TO TOP BUTTON WITH SVG PROGRESS RING */}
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
            stroke="#d9525a"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="138.23"
            strokeDashoffset="138.23"
          />
        </svg>
        <ArrowUp size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {/* FLOATING VOICE EXPERT WIDGET */}
      <VoiceExpertWidget />
    </div>
  );
}
