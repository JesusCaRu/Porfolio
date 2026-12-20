import PinosoRun from './PinosoRun';
import { ArrowDown, Download, Mail, MapPin } from 'lucide-react';
import { Github, Linkedin } from './SocialIcons';
import { useLanguage } from '../context/LanguageContext';
import { PORTFOLIO_OWNER, LINKEDIN, CV } from '../constants';
import { github } from '../projects';

export default function Hero() {
  const { t } = useLanguage();
  return (
    <section
      id="hero"
      className="subtle-dot-grid bg-slate-50 dark:bg-[#080B11] flex items-center min-h-[85svh] pt-28 sm:pt-36 pb-14 sm:pb-20"
    >
      <div className="wrap grid lg:grid-cols-[1.14fr_1fr] gap-10 xl:gap-16 items-center">
        <div className="max-w-2xl mx-auto lg:mx-0">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-300 font-semibold"
          >
            <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" />
            {t.hero.availability}
          </a>
          <h1 className="mt-5 text-[clamp(2.5rem,7.1vw,5.75rem)] font-extrabold tracking-[-.045em] leading-[1.06] text-balance">
            {PORTFOLIO_OWNER}
          </h1>
          <p className="mt-4 text-xl sm:text-2xl xl:text-3xl tracking-tight font-bold text-cyan-800 dark:text-cyan-300">
            {t.hero.role}
          </p>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-[55ch]">
            {t.hero.description}
          </p>
          <div className="flex flex-wrap gap-2 sm:gap-3 mt-7">
            <a className="action primary" href="#projects">
              {t.hero.btnProjects}
              <ArrowDown size={16} />
            </a>
            <a className="action card-surface" href={CV} download>
              <Download size={16} />
              {t.hero.btnCv}
            </a>
          </div>
          <div className="flex items-center flex-wrap gap-2 mt-5 text-slate-600 dark:text-slate-300">
            <a
              href="#contact"
              className="flex items-center gap-1.5 text-sm font-semibold hover:text-cyan-800 dark:hover:text-cyan-300 min-h-11"
            >
              <Mail size={17} />
              {t.hero.btnContact}
            </a>
            <a
              className="icon-btn"
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Github size={19} />
            </a>
            <a
              className="icon-btn"
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={19} />
            </a>
            <span className="inline-flex gap-1.5 items-center text-sm">
              <MapPin size={16} />
              Pinoso, Alicante
            </span>
          </div>
        </div>
        <PinosoRun />
      </div>
    </section>
  );
}
