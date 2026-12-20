import { useState, useRef, useEffect } from 'react';
import { Moon, Sun, Menu, X, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const sections = ['hero', 'projects', 'skills', 'experience', 'contact'] as const;

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  onOpenCommandPalette: () => void;
}

export default function Navbar({ darkMode, toggleDarkMode, onOpenCommandPalette }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { t, language, alternate } = useLanguage();
  const es = language === 'es';
  useEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    const desktop = matchMedia('(min-width:64rem)');
    const close = () => setOpen(false);
    desktop.addEventListener('change', close);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);
  const links = sections.map((id) => (
    <a key={id} href={'#' + id} onClick={() => setOpen(false)} className="nav-link">
      {t.nav[id === 'hero' ? 'home' : id]}
    </a>
  ));
  return (
    <header
      ref={header}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
      className="fixed top-3 sm:top-5 inset-x-0 z-40 wrap"
    >
      <div className="glass-dock rounded-2xl sm:rounded-full flex items-center justify-between pl-4 pr-1 sm:px-6 py-2">
        <a
          href="#hero"
          onClick={() => setOpen(false)}
          className="font-extrabold text-lg sm:text-xl tracking-tight"
        >
          Jesús<span className="text-cyan-700 dark:text-cyan-300">.dev</span>
        </a>
        <nav className="hidden lg:flex">{links}</nav>
        <div className="flex items-center sm:gap-1">
          <button
            className="icon-btn"
            onClick={() => {
              setOpen(false);
              onOpenCommandPalette();
            }}
            aria-keyshortcuts="Control+k Meta+k"
            title={t.nav.quickSearch}
          >
            <Search size={18} />
            <span className="sr-only">{t.nav.commandK}</span>
            <kbd className="hidden xl:inline text-xs ml-2">Ctrl K</kbd>
          </button>
          <a
            className="icon-btn text-sm font-bold"
            aria-label={es ? 'ES, cambiar a inglés' : 'EN, switch to Spanish'}
            href={alternate}
            hrefLang={es ? 'en' : 'es'}
            onClick={(event) => {
              event.currentTarget.hash = location.hash;
            }}
          >
            {language.toUpperCase()}
          </a>
          <button
            className="icon-btn"
            onClick={toggleDarkMode}
            aria-label={t.nav.toggleTheme[darkMode ? 0 : 1]}
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <div className="lg:hidden">
            <button
              className="icon-btn"
              ref={menu}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={es ? 'Menú de navegación' : 'Navigation menu'}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>
      <nav
        id="mobile-navigation"
        hidden={!open}
        className="glass-dock rounded-2xl p-2 mt-2 max-h-[calc(100dvh-6.5rem)] overflow-auto lg:hidden"
      >
        {links}
      </nav>
    </header>
  );
}
