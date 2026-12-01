import React from 'react';
import { CLINIC_META, type TranslationContent } from '../i18n/translations';
import { ClockIcon, MapPinIcon, PhoneIcon } from './DentalIcons';
import './IslandInfo.css';

interface IslandInfoProps {
  t: TranslationContent['island'];
}

export const IslandInfo: React.FC<IslandInfoProps> = ({ t }) => {
  return (
    <section className="island" aria-label="Quick clinic info">
      <div className="island__inner">
        <a
          href={CLINIC_META.twoGisUrl}
          target="_blank"
          rel="noreferrer"
          className="island__item"
        >
          <MapPinIcon className="island__icon" />
          <div className="island__body">
            <h2 className="island__title">{t.addressTitle}</h2>
            <p className="island__line">{t.addressLine1}</p>
            <p className="island__line island__line--sub">{t.addressLine2}</p>
          </div>
        </a>

        <div className="island__item">
          <ClockIcon className="island__icon" />
          <div className="island__body">
            <h2 className="island__title">{t.hoursTitle}</h2>
            <p className="island__line">{t.hoursLine1}</p>
            <p className="island__line island__line--sub">{t.hoursLine2}</p>
          </div>
        </div>

        <a href={CLINIC_META.phoneHref} className="island__item">
          <PhoneIcon className="island__icon" />
          <div className="island__body">
            <h2 className="island__title">{t.phoneTitle}</h2>
            <p className="island__line">{t.phoneLine1}</p>
            <p className="island__line island__line--sub">{t.phoneLine2}</p>
          </div>
        </a>
      </div>
    </section>
  );
};
