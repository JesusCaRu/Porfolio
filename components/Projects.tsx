import { useState } from 'react';
import {
  ArrowUpRight,
  FileText,
  ScanText,
  ChartColumn,
  Database,
  Monitor,
  LayoutList,
  ChevronDown,
} from 'lucide-react';
import { Github } from './SocialIcons';
import { useLanguage } from '../context/LanguageContext';
import { github } from '../projects';

function Diagram({ ats, es }: { ats: boolean; es: boolean }) {
  const steps = ats
    ? ([
        [FileText, es ? 'CV y oferta' : 'CV & job'],
        [ScanText, 'TF-IDF'],
        [ChartColumn, es ? 'Análisis' : 'Analysis'],
      ] as const)
    : ([
        [Monitor, 'JavaFX'],
        [LayoutList, es ? 'Ventas' : 'Sales'],
        [Database, 'MySQL'],
      ] as const);
  return (
    <div aria-hidden className={'diagram ' + (ats ? 'ats' : 'geo')}>
      {steps.map(([Icon, label]) => (
        <div key={label}>
          <Icon size={34} strokeWidth={1.5} />
          {label}
        </div>
      ))}
    </div>
  );
}

export default function Projects() {
  const { t, language } = useLanguage();
  const es = language === 'es';
  const [filter, setFilter] = useState('all');
  const filters = {
    all: es ? 'Todos' : 'All',
    fullstack: 'Full stack',
    backend: 'Backend',
    frontend: 'Frontend',
    data: es ? 'Datos' : 'Data',
    desktop: es ? 'Escritorio' : 'Desktop',
  };
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <h2>{t.projects.title}</h2>
        <div className="filters">
          {Object.entries(filters).map(([id, label]) => (
            <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id}>
              {label}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          {t.projects.list
            .filter((p) => filter === 'all' || filter === p.category)
            .map((p) => (
              <article key={p.id} className="project card-surface">
                {'image' in p ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={p.image}
                    alt={p.imageAlt}
                    className={
                      'w-full aspect-[1.9] object-cover ' + (p.id === 'stockflow' ? 'object-top' : '')
                    }
                  />
                ) : (
                  <Diagram ats={p.id === 'ats'} es={es} />
                )}
                <div className="p-5 flex flex-col grow">
                  <h3 className="text-xl font-bold tracking-tight">{p.title}</h3>
                  <p className="my-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {p.tech.map((tech) => (
                      <span className="tag" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
                  <details className="mt-auto">
                    <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm py-3">
                      {t.projects.archBreakdown}
                      <ChevronDown size={16} />
                    </summary>
                    {p.details.map((line) => (
                      <p className="text-sm leading-relaxed mb-3" key={line}>
                        {line}
                      </p>
                    ))}
                  </details>
                  <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 dark:border-slate-700 pt-2">
                    <a
                      aria-label={t.projects.viewCode + ' · ' + p.title}
                      className="inline-flex items-center gap-2 text-sm font-bold min-h-11"
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={16} />
                      {t.projects.viewCode}
                    </a>
                    {'demoLink' in p && (
                      <a
                        href={p.demoLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-800 dark:text-cyan-300"
                      >
                        {t.projects.viewDemo}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
        </div>
        <a
          className="action card-surface mt-8"
          href={github + '?tab=repositories'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {es ? 'Más proyectos en GitHub' : 'More projects on GitHub'}
          <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}
