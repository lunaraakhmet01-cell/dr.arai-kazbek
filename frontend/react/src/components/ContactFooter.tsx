import React, { useState } from 'react';
import { CLINIC_META, type Lang, type TranslationContent } from '../i18n/translations';
import { MapPinIcon, PhoneIcon, WhatsAppIcon } from './DentalIcons';
import './ContactFooter.css';

interface ContactFooterProps {
  t: TranslationContent['contact'];
  lang: Lang;
  selectedService: string;
  onSelectService: (service: string) => void;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '';

async function postAppointment(payload: {
  name: string;
  phone: string;
  service: string;
  problem: string;
  language: Lang;
}): Promise<{ id: number }> {
  const endpoints = API_BASE
    ? [`${API_BASE.replace(/\/$/, '')}/api/appointments/`]
    : ['/api/appointments/', 'http://127.0.0.1:8000/api/appointments/'];

  let lastError: unknown = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return (await res.json()) as { id: number };
      }
      if (res.status >= 400 && res.status < 500 && res.status !== 404) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `HTTP ${res.status}`);
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Network error');
}

export const ContactFooter: React.FC<ContactFooterProps> = ({
  t,
  lang,
  selectedService,
  onSelectService,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [problem, setProblem] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const service = t.serviceOptions.includes(selectedService)
    ? selectedService
    : selectedService || t.serviceOptions[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const data = await postAppointment({
        name,
        phone,
        service,
        problem,
        language: lang,
      });
      setCreatedId(data.id);
      setSubmitted(true);
    } catch {
      setSubmitError(t.errorText);
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappText =
    lang === 'kk'
      ? `Сәлеметсіз бе! Dr. Arai клиникасына жазылғым келеді.\nАты-жөнім: ${name}\nТелефон: ${phone}\nҚызмет: ${service}\nСипаттамасы: ${problem || '-'}`
      : `Здравствуйте! Хочу записаться в стоматологию Dr. Arai.\nИмя: ${name}\nТелефон: ${phone}\nУслуга: ${service}\nКомментарий: ${problem || '-'}`;

  const whatsappLink = `${CLINIC_META.whatsappHref}?text=${encodeURIComponent(whatsappText)}`;

  const { lat, lng } = CLINIC_META.coordinates;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.008}%2C${lat - 0.005}%2C${lng + 0.008}%2C${lat + 0.005}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <footer id="contact" className="contact-footer">
      <div className="contact-footer__inner">
        <div className="section-header section-header--right">
          <span className="section-eyebrow">{t.eyebrow}</span>
          <h2 className="section-title">{t.title}</h2>
        </div>

        <div className="contact-footer__grid">
          <div className="contact-info">
            <div className="contact-info__list">
              <a href={CLINIC_META.phoneHref} className="contact-info__block">
                <div className="contact-info__heading-row">
                  <PhoneIcon className="contact-info__icon" />
                  <span>{t.labels.phoneHeading}</span>
                </div>
                <span className="contact-info__value">{CLINIC_META.phoneDisplay}</span>
              </a>

              <a
                href={CLINIC_META.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="contact-info__block"
              >
                <div className="contact-info__heading-row">
                  <WhatsAppIcon className="contact-info__icon" />
                  <span>{t.labels.whatsappHeading}</span>
                </div>
                <span className="contact-info__value">{CLINIC_META.phoneDisplay}</span>
              </a>

              <a
                href={CLINIC_META.twoGisUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-info__block"
              >
                <div className="contact-info__heading-row">
                  <MapPinIcon className="contact-info__icon" />
                  <span>{t.labels.twoGisHeading}</span>
                </div>
                <span className="contact-info__value">{t.labels.twoGisText}</span>
              </a>

              <div className="contact-info__block contact-info__block--last">
                <div className="contact-info__heading-row">
                  <MapPinIcon className="contact-info__icon" />
                  <span>{t.labels.addressHeading}</span>
                </div>
                <span className="contact-info__value">{t.labels.addressText}</span>
                <span className="contact-info__value">{t.labels.hoursText}</span>
              </div>
            </div>

            <div className="contact-info__socials">
              <a
                href={CLINIC_META.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="contact-info__social-btn"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon />
              </a>
              <a
                href={CLINIC_META.phoneHref}
                className="contact-info__social-btn"
                aria-label="Phone"
              >
                <PhoneIcon />
              </a>
              <a
                href={CLINIC_META.twoGisUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-info__social-btn"
                aria-label="2GIS"
              >
                <MapPinIcon />
              </a>
            </div>
          </div>

          <div className="contact-form-card">
            <h3 className="contact-form-card__title">{t.formTitle}</h3>

            {submitted ? (
              <div className="contact-form-card__success">
                <h4>
                  {t.successTitle} {createdId ? `(№${createdId})` : ''}
                </h4>
                <p>{t.successText}</p>
                <div className="contact-form-card__success-actions">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-form-card__wa-btn"
                  >
                    {t.sendViaWhatsapp}
                  </a>
                  <button
                    type="button"
                    className="contact-form-card__reset-btn"
                    onClick={() => {
                      setSubmitted(false);
                      setCreatedId(null);
                      setName('');
                      setPhone('');
                      setProblem('');
                    }}
                  >
                    {t.resetForm}
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.fields.name}
                  className="contact-form__input"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.fields.phone}
                  className="contact-form__input"
                />
                <select
                  value={service}
                  onChange={(e) => onSelectService(e.target.value)}
                  className="contact-form__input contact-form__select"
                  aria-label={t.fields.service}
                >
                  {selectedService && !t.serviceOptions.includes(selectedService) && (
                    <option value={selectedService}>{selectedService}</option>
                  )}
                  {t.serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={4}
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder={t.fields.problem}
                  className="contact-form__input contact-form__textarea"
                />

                {submitError && (
                  <div className="contact-form__error" role="alert">
                    <p>{submitError}</p>
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-form__error-wa"
                    >
                      {t.sendViaWhatsapp}
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="contact-form__submit"
                >
                  {isSubmitting ? t.fields.submitting : t.fields.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="contact-map">
        <iframe
          title={t.mapCardTitle}
          src={osmEmbedUrl}
          className="contact-map__iframe"
          loading="lazy"
        />
        <div className="contact-map__floating-card">
          <div>
            <strong className="contact-map__title">{t.mapCardTitle}</strong>
            <p className="contact-map__address">{t.mapCardAddress}</p>
          </div>
          <a
            href={CLINIC_META.twoGisUrl}
            target="_blank"
            rel="noreferrer"
            className="contact-map__btn"
          >
            {t.mapCardBtn}
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>{t.footerCopy}</p>
      </div>
    </footer>
  );
};
