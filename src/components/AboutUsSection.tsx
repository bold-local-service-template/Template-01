import React from 'react';
import { ArrowUpRight, Award, Building2, Clock, ShieldCheck } from 'lucide-react';
import { AnimatedHeading, Eyebrow, SiteImage } from './ui/SectionHeading';

const HIGHLIGHTS = [
  {
    title: '10+ Years Experience',
    desc: 'Proven industrial and residential expertise.',
    icon: Award,
  },
  {
    title: 'Industrial And Residential',
    desc: 'Nothing is too big or too small for our team.',
    icon: Building2,
  },
  {
    title: '24/7 Emergency Cover',
    desc: 'Based in the Midlands, covering nationwide.',
    icon: Clock,
  },
  {
    title: 'Quality Products, Fair Prices',
    desc: 'Best products on the market at an affordable price.',
    icon: ShieldCheck,
  },
];

export const AboutUsSection: React.FC = () => {
  return (
    <section className="wrap about-us rv cv-section" id="about">
      <div className="about-us-grid">
        {/* Left: Photo Collage */}
        <div className="collage-wrap">
          <div className="exp-badge">
            <strong className="tabular-nums" data-count="10" data-suffix="+">
              10+
            </strong>
            <span>Years Of Experience</span>
          </div>

          <div
            className="ph collage-main clip-reveal-left"
            data-img="experienced heating and plumbing engineer inspecting boiler pipework"
            data-kw="heating engineer boiler pipework"
          >
            <SiteImage
              src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80"
              alt="Heating and plumbing engineer inspecting system pipework"
              width={900}
              height={1020}
              loading="lazy"
            />
          </div>

          <div
            className="ph collage-overlap"
            data-img="plumbing tools and brass pipe fittings on workbench"
            data-kw="plumbing tools brass fittings"
          >
            <SiteImage
              src="https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=700&q=80"
              alt="Professional plumbing tools and installation equipment"
              width={700}
              height={490}
              loading="lazy"
            />
          </div>
        </div>

        {/* Right: Copy + 4 Highlight Cards + CTA Pill */}
        <div>
          <Eyebrow label="About Us" />
          <AnimatedHeading
            lines={[
              ['Welcome', 'To', 'RSM'],
              ['Plumbing', 'And', 'Heating', 'Ltd.'],
            ]}
            highlightWord="Plumbing"
            sectionNum="01"
            className="about-us-heading"
          />

          <div className="about-us-copy">
            <p>
              We have over 10 years of experience in both industrial and residential plumbing and
              heating. Whilst based in the Midlands, we cover all areas nationwide on a 24/7 basis
              to ensure clients receive help in any emergency. Nothing is too big or too small for
              our team.
            </p>
            <p>
              We pride ourselves on a service driven by quality, reliability and customer care,
              within a time frame that suits the client. We use only the best products on the market
              at an affordable price. Our aim is to put our clients at ease, leaving them confident
              that we are the best company to complete the job, with a reliable, efficient service
              at all times.
            </p>
          </div>

          <div className="highlight-grid">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="highlight-card premium-card stagger-item"
                  style={{ transitionDelay: `${60 + idx * 60}ms` }}
                >
                  <div className="feature-tile" aria-hidden="true">
                    <Icon size={26} strokeWidth={1.75} />
                  </div>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <a className="pill" href="#quote" data-magnetic="true">
            Get A Free Quote{' '}
            <i>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </i>
          </a>
        </div>
      </div>
    </section>
  );
};
