import React, { useState } from 'react';
import { CLINIC_META, type TranslationContent } from '../i18n/translations';
import { StarIcon } from './DentalIcons';
import './Testimonials.css';

interface TestimonialsProps {
  t: TranslationContent['testimonials'];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ t }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const total = t.items.length;

  const visibleItems = [0, 1, 2].map((offset) => t.items[(activeIdx + offset) % total]);

  return (
    <section className="testimonials" aria-label={t.title}>
      <div className="testimonials__inner">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">{t.eyebrow}</span>
          <h2 className="section-title">{t.title}</h2>
        </div>

        <div className="testimonials__cards">
          {visibleItems.map((item, idx) => (
            <article
              key={`${item.id}-${idx}`}
              className={`testimonial-card ${idx > 0 ? 'testimonial-card--desktop-only' : ''}`}
            >
              <div className="testimonial-card__header">
                <div>
                  <h3 className="testimonial-card__name">{item.name}</h3>
                  <span className="testimonial-card__tag">{item.tag}</span>
                </div>
                <div className="testimonial-card__stars" aria-label={`${item.rating} of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, sIdx) => (
                    <StarIcon key={sIdx} className="testimonial-card__star" />
                  ))}
                </div>
              </div>
              <p className="testimonial-card__text">{item.text}</p>
            </article>
          ))}
        </div>

        <div className="testimonials__dots" role="tablist" aria-label="Testimonials pagination">
          {t.items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={`Review ${idx + 1}`}
              className={`testimonials__dot ${idx === activeIdx ? 'is-active' : ''}`}
              onClick={() => setActiveIdx(idx)}
            />
          ))}
        </div>

        <p className="testimonials__source">{t.sourceNote}</p>

        <a
          href={CLINIC_META.twoGisUrl}
          target="_blank"
          rel="noreferrer"
          className="testimonials__cta"
        >
          {t.ctaMore}
        </a>
      </div>
    </section>
  );
};
