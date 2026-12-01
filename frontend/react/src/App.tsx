import { useEffect, useState } from 'react';
import { AdminPanel } from './admin/AdminPanel';
import { About } from './components/About';
import { ClinicGallery } from './components/ClinicGallery';
import { ContactFooter } from './components/ContactFooter';
import { Faq } from './components/Faq';
import { Hero } from './components/Hero';
import { IslandInfo } from './components/IslandInfo';
import { Navbar } from './components/Navbar';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import { type Lang, TRANSLATIONS } from './i18n/translations';

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('dr_arai_lang');
    if (saved === 'kk' || saved === 'ru') return saved;
  } catch {
    // ignore storage restriction
  }
  return 'ru';
}

function isAdminRoute(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [selectedService, setSelectedService] = useState<string>('');

  const isOnAdmin = isAdminRoute(pathname);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isOnAdmin) return;
    document.documentElement.lang = lang === 'kk' ? 'kk' : 'ru';
    document.title = t.metaTitle;
    try {
      localStorage.setItem('dr_arai_lang', lang);
    } catch {
      // ignore storage restriction
    }
  }, [lang, t.metaTitle, isOnAdmin]);

  if (isOnAdmin) {
    return <AdminPanel />;
  }

  return (
    <>
      <Navbar lang={lang} setLang={setLang} t={t.nav} />
      <main>
        <Hero t={t.hero} />
        <IslandInfo t={t.island} />
        <Services t={t.services} onSelectService={setSelectedService} />
        <Testimonials t={t.testimonials} />
        <About t={t.about} />
        <ClinicGallery t={t.clinic} />
        <Faq t={t.faq} />
      </main>
      <ContactFooter
        t={t.contact}
        lang={lang}
        selectedService={selectedService}
        onSelectService={setSelectedService}
      />
    </>
  );
}

export default App;
