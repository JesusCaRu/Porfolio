import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { skills, skillGroups, type SkillGroup } from '../skills';

const groups = Object.keys(skillGroups) as SkillGroup[];

export default function Skills() {
  const { t, language } = useLanguage();
  const filterLabel = language === 'es' ? 'Filtrar competencias' : 'Filter skills';
  const label = (id: SkillGroup) =>
    skillGroups[id][language] + (id === 'all' ? ' (' + skills.length + ')' : '');
  const [filter, setFilter] = useState<SkillGroup>('featured');
  const visible = new Set(skills.filter((skill) => {
    if (filter === 'featured') return skill.featured;
    return filter === 'all' || skill.category === filter;
  }));
  return (
    <section id="skills" className="section bg-slate-50 dark:bg-[#090C13]">
      <div className="wrap">
        <h2>{t.skills.title}</h2>
        <label className="my-6 flex flex-wrap items-center gap-3 md:hidden">
          <span className="font-semibold text-sm">{filterLabel}</span>
          <select
            className="card-surface min-h-11 rounded-xl px-3 text-base grow max-w-full"
            value={filter}
            onChange={(event) => setFilter(event.currentTarget.value as SkillGroup)}
            aria-controls="skills-list"
          >
            {groups.map((id) => (
              <option key={id} value={id}>
                {label(id)}
              </option>
            ))}
          </select>
        </label>
        <div className="hidden md:block">
          <div className="filters" role="group" aria-label={filterLabel}>
            {groups.map((id) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                aria-pressed={id === filter}
                aria-controls="skills-list"
              >
                {label(id)}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="sr-only">
          {visible.size} {language === 'es' ? 'competencias' : 'skills'}
        </p>
        <ul id="skills-list" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {skills.map((skill) => {
            const { icon: Icon, title } = skill;
            const name = typeof title === 'string' ? title : title[language];
            return (
              <li
                key={name}
                data-filtered={!visible.has(skill)}
                className="flex items-start gap-3 py-4 border-t border-slate-200 dark:border-slate-800"
              >
                <div
                  aria-hidden="true"
                  className="bg-white rounded-xl size-11 grid place-items-center shrink-0 border border-slate-200 text-cyan-800"
                >
                  {typeof Icon === 'string' ? (
                    <img width={30} height={30} loading="lazy" src={'/images/' + Icon + '.svg'} alt="" />
                  ) : (
                    <Icon size={24} strokeWidth={1.8} />
                  )}
                </div>
                <div>
                  <h3 className="font-bold">{name}</h3>
                  <p className="mt-1 leading-relaxed text-sm text-slate-600 dark:text-slate-300">
                    {skill[language]}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
