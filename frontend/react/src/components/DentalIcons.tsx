import React from 'react';

export const ToothLogoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 54 60" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="toothLogoGrad" x1="27" y1="2" x2="27" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F0F6F9" />
        <stop offset="1" stopColor="#CDDFF2" />
      </linearGradient>
    </defs>
    <path
      d="M17.2 4.5C11.1 4.5 5.5 9.4 5.5 17.6C5.5 25.1 9.2 31.8 11.4 39.2C13.4 45.8 14.2 55.5 18.8 55.5C22.4 55.5 23.4 46.8 27 46.8C30.6 46.8 31.6 55.5 35.2 55.5C39.8 55.5 40.6 45.8 42.6 39.2C44.8 31.8 48.5 25.1 48.5 17.6C48.5 9.4 42.9 4.5 36.8 4.5C32.4 4.5 29.5 6.8 27 6.8C24.5 6.8 21.6 4.5 17.2 4.5Z"
      fill="url(#toothLogoGrad)"
      stroke="#44C6E9"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M14 14.5C15.5 11.2 18.4 10 21 10.3"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const ToothWatermarkIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 400 440" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="toothWatermarkGrad" x1="200" y1="0" x2="200" y2="440" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F0F6F9" stopOpacity="0.9" />
        <stop offset="1" stopColor="#CDDFF2" stopOpacity="0.65" />
      </linearGradient>
    </defs>
    <path
      d="M126 24C74 24 28 66 28 134C28 196 58 250 76 310C93 366 101 420 138 420C168 420 176 346 200 346C224 346 232 420 262 420C299 420 307 366 324 310C342 250 372 196 372 134C372 66 326 24 274 24C238 24 218 42 200 42C182 42 162 24 126 24Z"
      fill="url(#toothWatermarkGrad)"
    />
  </svg>
);

export type ServiceIconType =
  | 'implant'
  | 'braces'
  | 'cavity'
  | 'toothShine'
  | 'crownAlt'
  | 'goldenCrown';

export const ServiceIcon: React.FC<{ type: ServiceIconType; className?: string }> = ({
  type,
  className,
}) => {
  switch (type) {
    case 'implant':
      return (
        <svg viewBox="0 0 94 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="impCrown" x1="47" y1="4" x2="47" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0F6F9" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
            <linearGradient id="impScrew" x1="47" y1="50" x2="47" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#AAC8E3" />
              <stop offset="1" stopColor="#2977D5" />
            </linearGradient>
          </defs>
          <path
            d="M27 8C20 8 15 15 16 24C17 34 22 44 29 46H65C72 44 77 34 78 24C79 15 74 8 67 8C60 8 54 12 47 12C40 12 34 8 27 8Z"
            fill="url(#impCrown)"
            stroke="#8FB8DE"
            strokeWidth="1.5"
          />
          <rect x="35" y="46" width="24" height="7" rx="2" fill="#9BBCE0" />
          <path
            d="M32 58H62M34 67H60M36 76H58M39 85H55M43 93H51"
            stroke="url(#impScrew)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'braces':
      return (
        <svg viewBox="0 0 120 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bracesTooth" x1="60" y1="12" x2="60" y2="88" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0F6F9" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
          </defs>
          <path
            d="M32 14C20 14 14 25 14 40C14 55 21 67 26 78C30 86 35 90 42 90C49 90 52 76 60 76C68 76 71 90 78 90C85 90 90 86 94 78C99 67 106 55 106 40C106 25 100 14 88 14C78 14 70 20 60 20C50 20 42 14 32 14Z"
            fill="url(#bracesTooth)"
            stroke="#9BBCE0"
            strokeWidth="1.5"
          />
          <line x1="10" y1="45" x2="110" y2="45" stroke="#2977D5" strokeWidth="3" strokeLinecap="round" />
          <rect x="28" y="36" width="18" height="18" rx="4" fill="#E2E6F3" stroke="#44C6E9" strokeWidth="2" />
          <rect x="51" y="36" width="18" height="18" rx="4" fill="#E2E6F3" stroke="#44C6E9" strokeWidth="2" />
          <rect x="74" y="36" width="18" height="18" rx="4" fill="#E2E6F3" stroke="#44C6E9" strokeWidth="2" />
          <circle cx="37" cy="45" r="3" fill="#44C6E9" />
          <circle cx="60" cy="45" r="3" fill="#2977D5" />
          <circle cx="83" cy="45" r="3" fill="#44C6E9" />
        </svg>
      );

    case 'cavity':
      return (
        <svg viewBox="0 0 94 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="cavTooth" x1="47" y1="8" x2="47" y2="94" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0F6F9" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
          </defs>
          <path
            d="M30 8C19 8 10 17 10 31C10 44 17 55 21 68C24 79 26 94 34 94C40 94 42 80 47 80C52 80 54 94 60 94C68 94 70 79 73 68C77 55 84 44 84 31C84 17 75 8 64 8C56 8 51 12 47 12C43 12 38 8 30 8Z"
            fill="url(#cavTooth)"
            stroke="#9BBCE0"
            strokeWidth="1.5"
          />
          <circle cx="56" cy="30" r="11" fill="#44C6E9" fillOpacity="0.35" stroke="#2977D5" strokeWidth="2" />
          <path d="M51 30L55 34L62 26" stroke="#00296D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'toothShine':
      return (
        <svg viewBox="0 0 94 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="shineTooth" x1="47" y1="8" x2="47" y2="94" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0F6F9" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
          </defs>
          <path
            d="M30 10C19 10 10 19 10 33C10 46 17 57 21 70C24 81 26 94 34 94C40 94 42 80 47 80C52 80 54 94 60 94C68 94 70 79 73 68C77 55 84 44 84 33C84 19 75 10 64 10C56 10 51 14 47 14C43 14 38 10 30 10Z"
            fill="url(#shineTooth)"
            stroke="#9BBCE0"
            strokeWidth="1.5"
          />
          <path d="M16 10L18.5 16.5L25 19L18.5 21.5L16 28L13.5 21.5L7 19L13.5 16.5L16 10Z" fill="#44C6E9" />
          <path d="M77 54L79 59L84 61L79 63L77 68L75 63L70 61L75 59L77 54Z" fill="#2977D5" />
        </svg>
      );

    case 'crownAlt':
      return (
        <svg viewBox="0 0 90 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="crownTop" x1="45" y1="6" x2="45" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0F6F9" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
            <linearGradient id="crownNeck" x1="45" y1="45" x2="45" y2="62" gradientUnits="userSpaceOnUse">
              <stop stopColor="#AAC8E3" />
              <stop offset="1" stopColor="#C8DBED" />
            </linearGradient>
            <linearGradient id="crownBase" x1="45" y1="62" x2="45" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E8F2F8" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
          </defs>
          <path
            d="M22 10C15 10 10 18 12 28C14 37 19 42 25 44H65C71 42 76 37 78 28C80 18 75 10 68 10C60 10 54 15 45 15C36 15 30 10 22 10Z"
            fill="url(#crownTop)"
            stroke="#8FB8DE"
            strokeWidth="1.5"
          />
          <rect x="20" y="46" width="50" height="14" rx="4" fill="url(#crownNeck)" />
          <path
            d="M22 62H68C66 76 63 94 56 94C51 94 49 82 45 82C41 82 39 94 34 94C27 94 24 76 22 62Z"
            fill="url(#crownBase)"
            stroke="#9BBCE0"
            strokeWidth="1.5"
          />
          <circle cx="45" cy="53" r="3.5" fill="#44C6E9" />
        </svg>
      );

    case 'goldenCrown':
      return (
        <svg viewBox="0 0 94 100" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="goldCap" x1="47" y1="8" x2="47" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F9EE93" />
              <stop offset="1" stopColor="#E4BB29" />
            </linearGradient>
            <linearGradient id="goldRoot" x1="47" y1="52" x2="47" y2="94" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E8F2F8" />
              <stop offset="1" stopColor="#CDDFF2" />
            </linearGradient>
          </defs>
          <path
            d="M24 10C16 10 10 18 12 29C14 38 19 44 26 46H68C75 44 80 38 82 29C84 18 78 10 70 10C61 10 55 15 47 15C39 15 33 10 24 10Z"
            fill="url(#goldCap)"
            stroke="#D6A91D"
            strokeWidth="1.5"
          />
          <path
            d="M22 50H72C69 68 65 94 57 94C52 94 50 81 47 81C44 81 42 94 37 94C29 94 25 68 22 50Z"
            fill="url(#goldRoot)"
            stroke="#9BBCE0"
            strokeWidth="1.5"
          />
          <path d="M16 8L18 13L23 15L18 17L16 22L14 17L9 15L14 13L16 8Z" fill="#E4BB29" />
        </svg>
      );
  }
};

export const ArrowRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
    <path
      d="M3.5 9H14.5M14.5 9L9.5 4M14.5 9L9.5 14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const StarIcon: React.FC<{ filled?: boolean; className?: string }> = ({
  filled = true,
  className,
}) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden="true">
    <path
      d="M12 2.5L14.9 8.4L21.4 9.3L16.7 13.9L17.8 20.4L12 17.3L6.2 20.4L7.3 13.9L2.6 9.3L9.1 8.4L12 2.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const MapPinIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 21C15.5 17.4 19 14.1 19 10C19 6.1 15.9 3 12 3C8.1 3 5 6.1 5 10C5 14.1 8.5 17.4 12 21Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const ClockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 7V12L15.5 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PhoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.4 3.5H8.8L10.5 7.7L8.2 9.2C9.3 11.5 11.2 13.4 13.5 14.5L15 12.2L19.2 13.9V17.3C19.2 18.4 18.3 19.3 17.2 19.3C10.2 18.9 4.7 13.4 4.3 6.4C4.3 5.3 4.8 3.5 5.4 3.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2C7.1 3.2 3.2 7.1 3.2 12C3.2 13.7 3.7 15.3 4.5 16.6L3.3 20.7L7.6 19.6C8.9 20.3 10.4 20.8 12 20.8C16.9 20.8 20.8 16.9 20.8 12C20.8 7.1 16.9 3.2 12 3.2Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M9.4 8.8C9.2 8.4 8.9 8.4 8.7 8.4C8.4 8.4 8.1 8.5 7.9 8.8C7.6 9.1 7 9.6 7 10.8C7 12 7.9 13.2 8 13.4C8.2 13.6 9.8 16.2 12.4 17.2C14.6 18.1 15 17.9 15.5 17.8C16 17.8 17 17.2 17.2 16.6C17.4 16 17.4 15.5 17.3 15.4C17.3 15.3 17.1 15.2 16.8 15C16.4 14.9 14.9 14.1 14.6 14C14.3 13.9 14.1 13.8 13.9 14.1C13.7 14.4 13.1 15.1 12.9 15.3C12.8 15.5 12.6 15.5 12.3 15.4C11.9 15.2 10.9 14.9 9.7 13.8C8.8 13 8.2 12 8 11.7C7.9 11.4 8 11.2 8.2 11C8.3 10.9 8.5 10.7 8.7 10.5C8.8 10.3 8.9 10.2 9 10C9.1 9.8 9 9.6 9 9.5C8.9 9.3 9.5 9.1 9.4 8.8Z"
      fill="currentColor"
    />
  </svg>
);

export const ChevronIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 7.5L10 12.5L15 7.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
