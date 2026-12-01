import React, { useState } from 'react';
import { type ServiceItem, type TranslationContent } from '../i18n/translations';
import { ArrowRightIcon, ServiceIcon, ToothWatermarkIcon } from './DentalIcons';
import './Services.css';

interface ServicesProps {
  t: TranslationContent['services'];
  onSelectService: (serviceTitle: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ t, onSelectService }) => {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const handleBookFromModal = () => {
    if (!activeService) return;
    onSelectService(activeService.title);
    setActiveService(null);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="services">
      <ToothWatermarkIcon className="services__watermark" />

      <div className="services__inner">
        <div className="section-header">
          <span className="section-eyebrow section-eyebrow--blue">{t.eyebrow}</span>
          <h2 className="section-title">{t.title}</h2>
        </div>

        <div className="services__grid">
          {t.items.map((item) => (
            <article key={item.id} className="service-card">
              <div className="service-card__icon-wrap">
                <ServiceIcon type={item.icon} className="service-card__icon" />
              </div>
              <h3 className="service-card__title">{item.title}</h3>
              <p className="service-card__desc">{item.shortDesc}</p>
              <button
                type="button"
                className="service-card__more"
                onClick={() => setActiveService(item)}
              >
                <span>{t.moreBtn}</span>
                <ArrowRightIcon className="service-card__arrow" />
              </button>
            </article>
          ))}
        </div>
      </div>

      {activeService && (
        <div
          className="service-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setActiveService(null)}
        >
          <div className="service-modal" onClick={(e) => e.stopPropagation()}>
            <div className="service-modal__top">
              <ServiceIcon type={activeService.icon} className="service-modal__icon" />
              <div>
                <h3 id="service-modal-title" className="service-modal__title">
                  {activeService.title}
                </h3>
                <p className="service-modal__desc">{activeService.fullDesc}</p>
              </div>
            </div>

            <ul className="service-modal__list">
              {activeService.highlights.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>

            <div className="service-modal__actions">
              <button type="button" className="service-modal__book" onClick={handleBookFromModal}>
                {t.modalBookBtn}
              </button>
              <button
                type="button"
                className="service-modal__close"
                onClick={() => setActiveService(null)}
              >
                {t.modalCloseBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
