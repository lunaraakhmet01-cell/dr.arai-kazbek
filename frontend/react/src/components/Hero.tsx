import React from 'react';
import heroImg from '../assets/clinic/hero-dentist.jpg';
import { type TranslationContent } from '../i18n/translations';
import './Hero.css';

interface HeroProps {
  t: TranslationContent['hero'];
}

export const Hero: React.FC<HeroProps> = ({ t }) => {
  return (
    <section id="hero" className="hero">
      <div className="hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">{t.eyebrow}</p>

          <h1 className="hero__title">
            <span className="hero__title-top">{t.titleTop}</span>
            <span className="hero__title-accent">{t.titleAccent}</span>
          </h1>

          <div className="hero__badges">
            <span className="hero__badge hero__badge--24">{t.badge24}</span>
            <span className="hero__badge hero__badge--rating">{t.badgeRating}</span>
          </div>

          <p className="hero__description">{t.description}</p>

          <div className="hero__buttons">
            <div className="hero__cta-wrap">
              <a href="#contact" className="hero__cta-primary">
                {t.ctaPrimary}
              </a>
            </div>
            <a href="#services" className="hero__cta-secondary">
              {t.ctaSecondary}
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__circle" aria-hidden="true" />
          <img
            src={heroImg}
            alt="Стоматология Dr. Arai в Кызылорде"
            className="hero__photo"
          />
        </div>
      </div>
    </section>
  );
};
