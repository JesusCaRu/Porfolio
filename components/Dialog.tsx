import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Dialog({
  label,
  onClose,
  children,
  wide = false,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { language } = useLanguage();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={wide ? 'max-w-4xl' : 'max-w-xl'}
    >
      <div className="relative">
        <button
          autoFocus={wide}
          onClick={onClose}
          className="icon-btn absolute z-10 right-2 top-2 bg-white dark:bg-slate-900 rounded-full"
          aria-label={language === 'es' ? 'Cerrar' : 'Close'}
        >
          <X size={19} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
