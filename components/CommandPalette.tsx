import { useState, useRef, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { sections } from './Navbar';
import Dialog from './Dialog';
import { useLanguage } from '../context/LanguageContext';
import { CV, EMAIL } from '../constants';

export default function CommandPalette({
  onClose,
  darkMode,
  toggleDarkMode,
}: {
  onClose: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}) {
  const { t, language, alternate } = useLanguage();
  const es = language === 'es';
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [feedback, setFeedback] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: 'nearest' });
  }, [selected, query]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setFeedback(t.commandPalette.copiedEmailToast);
    } catch {
      setFeedback(EMAIL);
    }
  };
  const term = query.trim().toLowerCase();
  const commands = [
    ...sections.map((id) => ({
      title: t.nav[id === 'hero' ? 'home' : id],
      run: () => {
        onClose();
        if (location.hash === '#' + id) document.getElementById(id)?.scrollIntoView();
        else location.hash = id;
      },
    })),
    {
      title: t.nav.toggleTheme[darkMode ? 0 : 1],
      run: () => {
        toggleDarkMode();
        onClose();
      },
    },
    {
      title: es ? 'Switch to English' : 'Cambiar a español',
      run: () => {
        location.assign(alternate + location.hash);
        onClose();
      },
    },
    {
      title: t.commandPalette.downloadCv,
      run: () => {
        const link = document.createElement('a');
        link.href = CV;
        link.download = '';
        link.click();
        onClose();
      },
    },
    { title: t.commandPalette.copyEmail, run: copy },
    ...t.projects.list.map((p) => ({
      title: p.title + ' ↗',
      run: () => {
        window.open(p.link, '_blank', 'noopener,noreferrer');
        onClose();
      },
    })),
  ].filter((c) => c.title.toLowerCase().includes(term));
  return (
    <Dialog label={t.commandPalette.title} onClose={onClose}>
      <div className="flex items-center pl-4 pr-16 gap-3 border-b border-slate-200 dark:border-slate-800">
        <Search size={18} />
        <input
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="commands"
          aria-activedescendant={commands.length ? 'command-' + selected : undefined}
          aria-label={t.commandPalette.title}
          ref={input}
          className="min-w-0 w-full py-4"
          placeholder={t.commandPalette.placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
            setFeedback('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              onClose();
              return;
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const count = commands.length || 1;
              setSelected((selected + count + (e.key === 'ArrowDown' ? 1 : -1)) % count);
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              commands[selected]?.run();
            }
          }}
        />
      </div>
      <div
        role="listbox"
        aria-label={t.commandPalette.title}
        id="commands"
        className="max-h-[50dvh] overflow-auto p-2"
        ref={list}
      >
        {commands.map((cmd, i) => (
          <button
            role="option"
            aria-selected={selected === i}
            id={'command-' + i}
            key={cmd.title}
            tabIndex={-1}
            className="flex w-full p-3 justify-between items-center text-left text-sm rounded-lg aria-selected:bg-cyan-100 dark:aria-selected:bg-cyan-950"
            onMouseMove={() => setSelected(i)}
            onClick={cmd.run}
          >
            {cmd.title}
            {selected === i && <ArrowRight size={16} />}
          </button>
        ))}
      </div>
      {!commands.length && (
        <p className="p-5">
          {t.commandPalette.noResults} “{query}”
        </p>
      )}
      <p className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300" role="status">
        {feedback || t.commandPalette.hint}
      </p>
    </Dialog>
  );
}
