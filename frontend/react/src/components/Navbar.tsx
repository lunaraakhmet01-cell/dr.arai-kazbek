import React, { useState } from 'react';
import { CLINIC_META, type Lang, type TranslationContent } from '../i18n/translations';
import { PhoneIcon, ToothLogoIcon, WhatsAppIcon, MapPinIcon } from './DentalIcons';
import './Navbar.css';

interface NavbarProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TranslationContent['nav'];
}

export const Navbar: React.FC<NavbarProps> = ({ lang, setLang, t }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = () => setMenuOpen(false);

  return (
    <header className="navbar-wrapper">
      <nav className="navbar" aria-label="Primary navigation">
        <a href="#hero" className="navbar__brand" onClick={handleLinkClick}>
          <ToothLogoIcon className="navbar__logo-icon" />
          <div className="navbar__brand-text">
            <span className="navbar__brand-title">{CLINIC_META.brandName}</span>
            <span className="navbar__brand-sub">{t.brandSub}</span>
          </div>
        </a>

        <div className="navbar__links">
          <a href="#hero" className="navbar__link">
            {t.home}
          </a>
          <a href="#services" className="navbar__link">
            {t.services}
          </a>
          <a href="#about" className="navbar__link">
            {t.about}
          </a>
          <a href="#contact" className="navbar__link">
            {t.contact}
          </a>
        </div>

        <div className="navbar__actions">
          <div className="lang-switch" role="group" aria-label="Language switcher">
            <button
              type="button"
              className={`lang-switch__btn ${lang === 'kk' ? 'is-active' : ''}`}
              onClick={() => setLang('kk')}
            >
              ҚАЗ
            </button>
            <button
              type="button"
              className={`lang-switch__btn ${lang === 'ru' ? 'is-active' : ''}`}
              onClick={() => setLang('ru')}
            >
              РУС
            </button>
          </div>

          <a href="#contact" className="navbar__cta">
            {t.cta}
          </a>

          <button
            type="button"
            className={`navbar__burger ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            <span className="navbar__burger-line navbar__burger-line--1" />
            <span className="navbar__burger-line navbar__burger-line--2" />
            <span className="navbar__burger-line navbar__burger-line--3" />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <>
          <div className="mobile-menu-panel">
            <div className="mobile-menu-panel__left">
              <div className="mobile-menu-panel__socials">
                <a
                  href={CLINIC_META.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mobile-menu-panel__icon-btn"
                  aria-label="WhatsApp"
                >
                  <WhatsAppIcon />
                </a>
                <a
                  href={CLINIC_META.phoneHref}
                  className="mobile-menu-panel__icon-btn"
                  aria-label="Phone"
                >
                  <PhoneIcon />
                </a>
                <a
                  href={CLINIC_META.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mobile-menu-panel__icon-btn"
                  aria-label="2GIS"
                >
                  <MapPinIcon />
                </a>
              </div>
              <a href="#contact" className="mobile-menu-panel__cta" onClick={handleLinkClick}>
                {t.cta}
              </a>
            </div>

            <div className="mobile-menu-panel__right">
              <a href="#hero" className="mobile-menu-panel__link" onClick={handleLinkClick}>
                {t.home}
              </a>
              <a href="#services" className="mobile-menu-panel__link" onClick={handleLinkClick}>
                {t.services}
              </a>
              <a href="#about" className="mobile-menu-panel__link" onClick={handleLinkClick}>
                {t.about}
              </a>
              <a href="#contact" className="mobile-menu-panel__link" onClick={handleLinkClick}>
                {t.contact}
              </a>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-backdrop"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
        </>
      )}
    </header>
  );
};
