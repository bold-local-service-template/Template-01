import React, { useEffect, useRef } from 'react';
import { Quote, ShieldCheck, Star } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';

interface RealReview {
  id: number;
  title: string;
  text: string;
  name: string;
  detail?: string;
}

const REAL_REVIEWS: RealReview[] = [
  {
    id: 1,
    title: 'A company worth recommending',
    text: 'I am very pleased with the work that the boys did. Thank you',
    name: 'John McEvoy',
  },
  {
    id: 2,
    title: 'Thank you',
    text: 'Very good job !',
    name: 'Alan Clarke',
    detail: 'ACC',
  },
  {
    id: 3,
    title: 'Great Job',
    text: 'RSM thank you for you great job. Highly recommended.',
    name: 'Julia Lennon',
  },
  {
    id: 4,
    title: 'Great',
    text: 'Thank you !',
    name: 'Thomas White',
  },
  {
    id: 5,
    title: 'Good Job',
    text: 'Thank you for fantastic service !',
    name: 'Wojciech',
  },
  {
    id: 6,
    title: 'Great service !!',
    text: 'RSM thank you for you great job. Highly recommended.',
    name: 'John',
  },
  {
    id: 7,
    title: 'Brilliant Service',
    text: 'Highly recommended. Brilliant service',
    name: 'Mary Dunne',
  },
  {
    id: 8,
    title: 'Quality service',
    text: 'Professional, efficient and friendly service, will definitely recommend to friends and family. Excellent company!',
    name: 'David McDermott',
  },
  {
    id: 9,
    title: 'Great service',
    text: 'Absolutely fantastic service from start to finish. Professional, reliable and efficient, would highly recommend.',
    name: 'Emma Farrell',
  },
  {
    id: 10,
    title: 'Highly recommend',
    text: 'The lads removed my old leaking oil burner, fitted a new one and carried out a power flush on the whole system. Huge improvement the heat in the house. Thanks again',
    name: 'Stephen Coffey',
  },
];

/* TODO: Add the real registrations/certifications the client holds. Never write specific certification names unless the client confirms them. */
const CERT_PLACEHOLDERS = [
  '[CERTIFICATION BADGE]',
  '[CERTIFICATION BADGE]',
  '[CERTIFICATION BADGE]',
  '[CERTIFICATION BADGE]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const ReviewCard: React.FC<{ review: RealReview }> = ({ review }) => (
  <article className="review-card">
    <div>
      <div className="review-card-top">
        <div className="stars-row" aria-label="5 out of 5 stars">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star key={s} size={17} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />
          ))}
        </div>
        <span className="review-quote-tile" aria-hidden="true">
          <Quote size={18} strokeWidth={1.75} />
        </span>
      </div>

      <h3 className="review-card-title">{review.title}</h3>
      <p className="review-quote">{review.text}</p>
    </div>

    <div className="review-author">
      <span className="avatar-initials" aria-hidden="true">
        {getInitials(review.name)}
      </span>
      <div>
        <strong>{review.name}</strong>
        {review.detail && <span>{review.detail}</span>}
      </div>
    </div>
  </article>
);

export const ReviewsSection: React.FC = () => {
  const marqueeWrapRef = useRef<HTMLDivElement | null>(null);

  // Pause marquee animation when off-screen (zero React state)
  useEffect(() => {
    const el = marqueeWrapRef.current;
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
    <div className="panel-glow-wrap cv-section">
      <section className="rev-upgraded rv" id="reviews">
        <div className="rev-header-row">
          <div>
            <Eyebrow label="Reviews" />
            <AnimatedHeading
              lines={[
                ['Trusted', 'By', 'Homeowners'],
                ['And', 'Businesses.'],
              ]}
              highlightWord="Trusted"
              sectionNum="06"
            />
          </div>

          <div className="rating-summary-card premium-card stagger-item">
            <div className="rating-big tabular-nums">5.0</div>
            <div>
              <div className="stars-row" aria-label="5.0 out of 5 stars">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    strokeWidth={1.75}
                    fill="currentColor"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <div className="rating-sub">Average Rating Based On 10 Ratings</div>
            </div>
          </div>
        </div>

        {/* Continuous Right-to-Left Marquee */}
        <div
          ref={marqueeWrapRef}
          className="reviews-marquee-wrap"
          role="region"
          aria-label="Client reviews"
        >
          <div className="reviews-marquee-track">
            <div className="reviews-marquee-group">
              {REAL_REVIEWS.map((review) => (
                <ReviewCard key={`a-${review.id}`} review={review} />
              ))}
            </div>
            <div className="reviews-marquee-group reviews-marquee-dup" aria-hidden="true">
              {REAL_REVIEWS.map((review) => (
                <ReviewCard key={`b-${review.id}`} review={review} />
              ))}
            </div>
          </div>
        </div>

        {/* TODO: Add the real registrations/certifications the client holds. Never write specific certification names unless the client confirms them. */}
        <div className="cert-row" aria-label="Certifications and registrations">
          {CERT_PLACEHOLDERS.map((label, idx) => (
            <span key={idx} className="cert-chip">
              <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
