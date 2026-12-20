import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { ArrowUp } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Contact from './components/Contact';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { EMAIL, PORTFOLIO_OWNER, LINKEDIN } from './constants';
import { github } from './projects';
import type { Language } from './types';

const CommandPalette = lazy(() => import('./components/CommandPalette'));

function BackToTop() {
  const { language } = useLanguage();
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const wide = matchMedia('(min-width: 84rem)');
    const update = () => {
      if (!link.current || !wide.matches) return;
      const hidden = window.scrollY < 350;
      if (link.current.hidden !== hidden) link.current.hidden = hidden;
      if (hidden) return;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      link.current.style.setProperty('--progress', (window.scrollY / Math.max(1, distance)) * 100 + '%');
    };
    const observer = new ResizeObserver(update);
    const sync = () => {
      if (wide.matches) {
        update();
        observer.observe(document.body);
        window.addEventListener('scroll', update, { passive: true });
      } else {
        observer.disconnect();
        window.removeEventListener('scroll', update);
      }
    };
    sync();
    wide.addEventListener('change', sync);
    return () => {
      wide.removeEventListener('change', sync);
      observer.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);
  return (
    <a
      ref={link}
      hidden
      href="#hero"
      className="back-top"
      aria-label={language === 'es' ? 'Volver arriba' : 'Back to top'}
    >
      <span>
        <ArrowUp size={18} />
      </span>
    </a>
  );
}

function Portfolio() {
  const { language, t } = useLanguage();
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    setDarkMode(document.documentElement.classList.contains('dark'));
  }, []);
  const [open, setOpen] = useState(false);
  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark', !darkMode);
    setDarkMode(!darkMode);
    try {
      localStorage.setItem('theme', darkMode ? 'light' : 'dark');
    } catch {
      /* Storage may be disabled. */
    }
  };
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!document.querySelector('dialog[open]') || open) setOpen(!open);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        {language === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <Navbar
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenCommandPalette={() => setOpen(true)}
      />
      {open && (
        <Suspense fallback={null}>
          <CommandPalette
            onClose={() => setOpen(false)}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
          />
        </Suspense>
      )}
      <main id="main-content">
        <Hero />
        <Projects />
        <Skills />
        <Experience />
        <Contact />
      </main>
      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="wrap flex flex-wrap items-center justify-between gap-5 pt-9 pb-20 text-sm text-slate-600 dark:text-slate-300">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {PORTFOLIO_OWNER}
          </p>
          <div className="flex items-center gap-5 font-semibold">
            <a href={github}>GitHub</a>
            <a href={LINKEDIN}>LinkedIn</a>
            <a href={'mailto:' + EMAIL}>{t.nav.contact}</a>
          </div>
        </div>
      </footer>
      <BackToTop />
    </>
  );
}

export default function App({ language }: { language: Language }) {
  return (
    <LanguageProvider language={language}>
      <Portfolio />
      {import.meta.env.PROD && !import.meta.env.SSR &&
        !['localhost', '127.0.0.1'].includes(location.hostname) && <Analytics />}
    </LanguageProvider>
  );
}
