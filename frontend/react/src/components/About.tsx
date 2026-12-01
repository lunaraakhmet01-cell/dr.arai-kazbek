import React from 'react';
import doctorImg from '../assets/clinic/doctor-portrait.jpg';
import { type TranslationContent } from '../i18n/translations';
import './About.css';

interface AboutProps {
  t: TranslationContent['about'];
}

export const About: React.FC<AboutProps> = ({ t }) => {
  return (
    <section id="about" className="about">
      <div className="about__inner">
        <div className="about__photo-wrap">
          <img
            src={doctorImg}
            alt={t.title}
            className="about__photo"
          />
        </div>

        <div className="about__content">
          <div className="section-header">
            <span className="section-eyebrow">{t.eyebrow}</span>
            <h2 className="section-title">{t.title}</h2>
          </div>

          <p className="about__role">{t.role}</p>

          <div className="about__paragraphs">
            {t.paragraphs.map((p, idx) => (
              <p key={idx} className="about__text">
                {p}
              </p>
            ))}
          </div>

          <div className="about__credentials">
            <h3 className="about__credentials-title">{t.credentialsTitle}</h3>
            <ul className="about__list">
              {t.credentials.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
