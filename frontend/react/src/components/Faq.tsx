import React, { useState } from 'react';
import { type TranslationContent } from '../i18n/translations';
import { ChevronIcon } from './DentalIcons';
import './Faq.css';

interface FaqProps {
  t: TranslationContent['faq'];
}

export const Faq: React.FC<FaqProps> = ({ t }) => {
  const [openId, setOpenId] = useState<string | null>(t.items[0]?.id ?? null);

  return (
    <section className="faq" aria-label={t.title}>
      <div className="faq__inner">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">{t.eyebrow}</span>
          <h2 className="section-title">{t.title}</h2>
        </div>

        <div className="faq__list">
          {t.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq__trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                >
                  <span className="faq__question">{item.question}</span>
                  <ChevronIcon className="faq__chevron" />
                </button>
                {isOpen && (
                  <div className="faq__answer-box">
                    <p className="faq__answer">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
