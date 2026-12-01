import React, { useEffect, useRef, useState } from 'react';
import clinic1 from '../assets/clinic/clinic-1.jpg';
import clinic2 from '../assets/clinic/clinic-2.jpg';
import clinic3 from '../assets/clinic/clinic-3.jpg';
import heroDentist from '../assets/clinic/hero-dentist.jpg';
import { type TranslationContent } from '../i18n/translations';
import { ChevronIcon } from './DentalIcons';
import './ClinicGallery.css';

interface ClinicGalleryProps {
  t: TranslationContent['clinic'];
}

const CARD_IMAGES = [clinic1, clinic2, heroDentist, clinic3];

const BUBBLES = [
  { size: 150, top: '52%', right: '32%' },
  { size: 84, top: '28%', right: '14%' },
  { size: 84, top: '62%', right: '8%' },
  { size: 84, top: '12%', right: '4%' },
  { size: 46, top: '48%', right: '22%' },
  { size: 46, top: '26%', right: '38%' },
  { size: 46, top: '6%', right: '26%' },
  { size: 46, top: '28%', right: '2%' },
  { size: 28, top: '18%', right: '18%' },
  { size: 28, top: '40%', right: '28%' },
];

const OFFSETS = [-2, -1, 0, 1, 2] as const;

export const ClinicGallery: React.FC<ClinicGalleryProps> = ({ t }) => {
  const total = t.cards.length;
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const activeIdx = ((step % total) + total) % total;

  const prev = () => setStep((s) => s - 1);
  const next = () => setStep((s) => s + 1);

  const goToIndex = (targetIdx: number) => {
    let diff = targetIdx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    if (diff !== 0) {
      setStep((s) => s + diff);
    }
  };

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      setStep((s) => s + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) next();
      else prev();
    }
  };

  return (
    <section
      className="clinic-gallery"
      aria-label={t.title}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="clinic-gallery__bubbles" aria-hidden="true">
        {BUBBLES.map((b, idx) => (
          <span
            key={idx}
            className="clinic-gallery__bubble"
            style={{ width: b.size, height: b.size, top: b.top, right: b.right }}
          />
        ))}
      </div>

      <div className="clinic-gallery__inner">
        <div className="clinic-gallery__top-bar">
          <div className="section-header">
            <span className="section-eyebrow">{t.eyebrow}</span>
            <h2 className="section-title">{t.title}</h2>
          </div>

          <div className="clinic-gallery__controls">
            <span className="clinic-gallery__counter">
              {String(activeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="clinic-gallery__nav-btn clinic-gallery__nav-btn--prev"
              onClick={prev}
              aria-label={t.prevLabel}
            >
              <ChevronIcon />
            </button>
            <button
              type="button"
              className="clinic-gallery__nav-btn clinic-gallery__nav-btn--next"
              onClick={next}
              aria-label={t.nextLabel}
            >
              <ChevronIcon />
            </button>
          </div>
        </div>

        <div
          className="clinic-carousel"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <div className="clinic-carousel__viewport">
            {OFFSETS.map((offset) => {
              const virtualIdx = step + offset;
              const itemIdx = ((virtualIdx % total) + total) % total;
              const card = t.cards[itemIdx];
              const imgSrc = CARD_IMAGES[itemIdx % CARD_IMAGES.length];

              let posClass = 'clinic-card--center';
              if (offset === -1) posClass = 'clinic-card--prev';
              else if (offset === 1) posClass = 'clinic-card--next';
              else if (offset <= -2) posClass = 'clinic-card--far-prev';
              else if (offset >= 2) posClass = 'clinic-card--far-next';

              const isClickableSide = offset === -1 || offset === 1;

              return (
                <article
                  key={virtualIdx}
                  className={`clinic-card ${posClass}`}
                  aria-hidden={offset !== 0}
                  onClick={() => {
                    if (offset === -1) prev();
                    else if (offset === 1) next();
                  }}
                  style={{ cursor: isClickableSide ? 'pointer' : 'default' }}
                >
                  <div className="clinic-card__media">
                    <img
                      src={imgSrc}
                      alt={card.title}
                      className="clinic-card__img"
                      draggable={false}
                    />
                    <span className="clinic-card__badge">{card.badge}</span>
                    <span className="clinic-card__num">
                      {String(itemIdx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="clinic-card__body">
                    <h3 className="clinic-card__title">{card.title}</h3>
                    <p className="clinic-card__desc">{card.description}</p>
                    <div className="clinic-card__meta">
                      <span className="clinic-card__meta-dot" aria-hidden="true" />
                      <span>{card.meta}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="clinic-gallery__dots" role="tablist" aria-label={t.title}>
          {t.cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={card.title}
              className={`clinic-gallery__dot ${idx === activeIdx ? 'is-active' : ''}`}
              onClick={() => goToIndex(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
