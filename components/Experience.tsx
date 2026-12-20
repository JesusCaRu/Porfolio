import { useState } from 'react';
import { Briefcase, GraduationCap, FileBadge, Download, ExternalLink, Award } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { EducationItem } from '../types';
import Dialog from './Dialog';

export default function Experience() {
  const { t, language } = useLanguage();
  const [selectedCert, setSelectedCert] = useState<EducationItem | null>(null);
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2 className="mb-10">{t.experience.title}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-800 dark:text-cyan-400 border border-cyan-500/20">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.experience.workTitle}</h3>
              </div>
            </div>

            <div className="relative pl-4 sm:pl-7 space-y-6">
              <div className="absolute left-0 top-3 bottom-3 w-[1.5px] bg-slate-200 dark:bg-slate-800"></div>

              {t.experience.list.map((job) => (
                <div key={job.id} className="relative">
                  <span className="absolute -left-[22px] sm:-left-[34px] top-3 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#090C13] bg-cyan-500 shadow-sm"></span>

                  <div className="card-surface p-5 sm:p-6 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-800 dark:group-hover:text-cyan-400 transition-colors">
                        {job.title}
                      </h4>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {job.isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 "></span>
                            {language === 'es' ? 'Actual' : 'Current'}
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          {job.period}
                        </span>
                      </div>
                    </div>

                    <div className="text-cyan-800 dark:text-cyan-400 font-medium text-sm mb-3">
                      {job.company}{' '}
                      {job.location && (
                        <span className="text-slate-600 dark:text-slate-400 font-normal">
                          · {job.location}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 font-sans">
                      {job.description}
                    </p>

                    {job.bullets && job.bullets.length > 0 && (
                      <details className="mb-4">
                        <summary className="cursor-pointer text-sm font-bold text-cyan-800 dark:text-cyan-300 py-2">
                          {language === 'es' ? 'Responsabilidades' : 'Responsibilities'}
                        </summary>
                        <ul className="space-y-2 mt-2">
                          {job.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                            >
                              <span className="mt-1.5 w-1 h-1 rounded-full bg-cyan-500 shrink-0"></span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {job.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 text-xs font-mono rounded-md bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.experience.eduTitle}</h3>
              </div>
            </div>

            <div className="space-y-3.5">
              {t.experience.education.map((edu, index) => (
                <div key={index} className="card-surface p-5 rounded-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {edu.certificate && (
                        <span className="p-1 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                          <Award size={15} />
                        </span>
                      )}
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-800 dark:group-hover:text-cyan-400 transition-colors">
                        {edu.degree}
                      </h4>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      {edu.year}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 font-mono mb-3">
                    {edu.institution}{' '}
                    {edu.badge && (
                      <span className="text-indigo-700 dark:text-indigo-300 font-semibold">
                        · {edu.badge}
                      </span>
                    )}
                  </div>

                  {edu.skills && (
                    <div className="flex flex-wrap gap-1.5">
                      {edu.skills.map((skillItem, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2 py-0.5 text-xs font-mono rounded bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400"
                        >
                          {skillItem}
                        </span>
                      ))}
                    </div>
                  )}

                  {edu.certificate && (
                    <button className="action primary mt-4" onClick={() => setSelectedCert(edu)}>
                      <FileBadge size={16} />
                      {t.experience.viewCert}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <h3 className="font-bold mt-8 mb-2">{t.experience.languagesTitle}</h3>
            {t.experience.languages.map((lang) => (
              <p className="text-sm leading-7" key={lang.name}>
                {lang.name} · {lang.level}
              </p>
            ))}
          </div>
        </div>
        {selectedCert?.certificate && (
          <Dialog wide label={selectedCert.degree} onClose={() => setSelectedCert(null)}>
            <div className="p-5">
              <h3 className="font-bold pr-10">{selectedCert.degree}</h3>
              <p className="text-sm mt-1">{selectedCert.institution}</p>
              <img
                className="max-h-[55dvh] w-full object-contain my-5"
                src={selectedCert.certificate}
                alt={selectedCert.degree}
              />
              <h4 className="font-semibold text-sm">{t.experience.validatedSkills}</h4>
              <p className="mt-1 text-sm">{selectedCert.skills?.join(' · ')}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a className="action primary" href={selectedCert.certificate} download>
                  <Download size={15} />
                  {t.experience.downloadCert}
                </a>
                <a
                  className="action card-surface"
                  href={selectedCert.certificate}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} />
                  {t.experience.openOriginal}
                </a>
              </div>
            </div>
          </Dialog>
        )}
      </div>
    </section>
  );
}
