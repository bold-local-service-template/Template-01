import React, { useEffect, useRef } from 'react';
import { Quote, ShieldCheck, Star } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { useSiteConfig } from '../context/SiteConfigContext';
import type { ReviewItem } from '../siteConfig';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const ReviewCard: React.FC<{ review: ReviewItem }> = ({ review }) => {
  const hasValidRating =
    typeof review.rating === 'number' && review.rating >= 1 && review.rating <= 5;
  const starsCount = hasValidRating ? Math.round(review.rating!) : 0;

  return (
    <article className="review-card">
      <div>
        <div className="review-card-top">
          {hasValidRating ? (
            <div className="stars-row" aria-label={`${starsCount} out of 5 stars`}>
              {Array.from({ length: starsCount }).map((_, s) => (
                <Star key={s} size={17} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />
              ))}
            </div>
          ) : (
            <span />
          )}
          <span className="review-quote-tile" aria-hidden="true">
            <Quote size={18} strokeWidth={1.75} />
          </span>
        </div>

        <p className="review-quote">{review.quote}</p>
      </div>

      <div className="review-author">
        <span className="avatar-initials" aria-hidden="true">
          {getInitials(review.author)}
        </span>
        <div>
          <strong>{review.author}</strong>
        </div>
      </div>
    </article>
  );
};

export const ReviewsSection: React.FC = () => {
  const { details } = useSiteConfig();
  const { reviews, certifications } = details;
  const marqueeWrapRef = useRef<HTMLDivElement | null>(null);

  const visibleReviews = reviews.items.filter(
    (item) => item.author.trim() && item.quote.trim()
  );
  const visibleCerts = certifications.map((c) => c.trim()).filter(Boolean);

  const highlightText = reviews.headingHighlight.trim() || 'Trusted';
  const highlightWords = highlightText.split(/\s+/).filter(Boolean);

  const hasRatingSummary = Boolean(reviews.ratingScore.trim() || reviews.ratingCaption.trim());

  // Repeat reviews enough times so marquee seamlessly loops even with 1-3 testimonials
  const repeatedReviews =
    visibleReviews.length > 0 && visibleReviews.length < 4
      ? [...visibleReviews, ...visibleReviews, ...visibleReviews]
      : visibleReviews;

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
  }, [visibleReviews.length]);

  if (visibleReviews.length === 0 && !hasRatingSummary && visibleCerts.length === 0) {
    return null;
  }

  return (
    <div className="panel-glow-wrap cv-section">
      <section className="rev-upgraded rv" id="reviews">
        <div className="rev-header-row">
          <div>
            <Eyebrow label="Reviews" />
            <AnimatedHeading
              lines={[
                [...highlightWords, 'By', 'Homeowners'],
                ['And', 'Businesses.'],
              ]}
              highlightWord={highlightText}
              sectionNum="06"
            />
          </div>

          {hasRatingSummary && (
            <div className="rating-summary-card premium-card stagger-item">
              {reviews.ratingScore.trim() && (
                <div className="rating-big tabular-nums">{reviews.ratingScore}</div>
              )}
              <div>
                <div className="stars-row" aria-label="5 out of 5 stars">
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
                {reviews.ratingCaption.trim() && (
                  <div className="rating-sub">{reviews.ratingCaption}</div>
                )}
              </div>
            </div>
          )}
        </div>

        {repeatedReviews.length > 0 && (
          <div
            ref={marqueeWrapRef}
            className="reviews-marquee-wrap"
            role="region"
            aria-label="Client reviews"
          >
            <div className="reviews-marquee-track">
              <div className="reviews-marquee-group">
                {repeatedReviews.map((review, idx) => (
                  <ReviewCard key={`a-${idx}`} review={review} />
                ))}
              </div>
              <div className="reviews-marquee-group reviews-marquee-dup" aria-hidden="true">
                {repeatedReviews.map((review, idx) => (
                  <ReviewCard key={`b-${idx}`} review={review} />
                ))}
              </div>
            </div>
          </div>
        )}

        {visibleCerts.length > 0 && (
          <div className="cert-row" aria-label="Certifications and registrations">
            {visibleCerts.map((label, idx) => (
              <span key={`${label}-${idx}`} className="cert-chip">
                <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
