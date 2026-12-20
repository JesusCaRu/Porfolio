import { useEffect, useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone, Send, Loader2, CheckCircle2, AlertCircle, Copy, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EMAIL } from '../constants';

const Contact = () => {
  const { t, language } = useLanguage();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  useEffect(() => {
    if (!copiedEmail) return;
    const timer = setTimeout(() => setCopiedEmail(false), 3000);
    return () => clearTimeout(timer);
  }, [copiedEmail]);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiedEmail(true);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
      setCopiedEmail(false);
    }
  };
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (fields._honey || status === 'loading') return;
    setStatus('loading');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...fields, _subject: '[Portfolio] ' + (fields.subject || fields.name) }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') {
        setStatus('error');
        return;
      }
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timeout);
    }
  };
  return (
    <section id="contact" className="section bg-slate-50 dark:bg-[#090C13]">
      <div className="wrap">
        <div className="text-center mb-10">
          <h2 className="mb-4">{t.contact.title}</h2>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {t.contact.desc}
          </p>
        </div>

        <div className="card-surface max-w-5xl mx-auto rounded-3xl shadow-xl overflow-hidden">
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-5 bg-slate-900 dark:bg-[#0C101B] p-5 sm:p-7 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-6 leading-tight">{t.contact.badge}</h3>

                <div className="space-y-6">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-slate-400 mb-0.5">{t.contact.email}</div>
                      <a
                        href={'mailto:' + EMAIL}
                        className="text-sm font-semibold hover:text-cyan-400 transition-colors block [overflow-wrap:anywhere]"
                      >
                        {EMAIL}
                      </a>
                      <button
                        onClick={copyEmail}
                        className="mt-1.5 min-h-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-sm text-cyan-300 border border-white/10 transition-colors cursor-pointer"
                      >
                        {copiedEmail ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        <span role="status">
                          {copiedEmail
                            ? t.contact.emailCopied
                            : copyFailed
                              ? language === 'es'
                                ? 'Selecciona el correo para copiarlo'
                                : 'Select the email to copy it'
                              : t.contact.copyEmail}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 mb-0.5">{t.contact.phone}</div>
                      <a
                        href="tel:+34684410041"
                        className="text-sm font-semibold hover:text-indigo-400 transition-colors font-medium"
                      >
                        +34 684 41 00 41
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 mb-0.5">{t.contact.location}</div>
                      <span className="text-sm font-semibold text-slate-200">{t.contact.locationVal}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 relative z-10 flex items-center gap-2 text-sm text-emerald-400">
                {t.contact.availability}
              </div>
            </div>

            <div className="contact-form lg:col-span-7 p-5 sm:p-7 lg:p-10">
              <form
                method="post"
                onSubmit={handleSubmit}
                onChange={() => {
                  if (status !== 'loading') setStatus('idle');
                }}
              >
                <fieldset disabled={status === 'loading'} className="space-y-4 min-w-0">
                  <input type="text" name="_honey" style={{ display: 'none' }} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                      >
                        {t.contact.form.name}
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        autoComplete="name"
                        required

                        placeholder={t.contact.form.namePlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-base transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                      >
                        {t.contact.form.email}
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        autoComplete="email"
                        required

                        placeholder={t.contact.form.emailPlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-base transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                    >
                      {t.contact.form.subject}
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"

                      placeholder={t.contact.form.subjectPlaceholder}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-base transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                    >
                      {t.contact.form.message}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      required

                      placeholder={t.contact.form.messagePlaceholder}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-base transition-all resize-y"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className={`w-full py-3 px-6 rounded-xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer
                    ${
                      status === 'loading'
                        ? 'bg-slate-400 dark:bg-slate-700 text-white cursor-not-allowed'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 shadow-slate-900/10'
                    }`}
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        <span>{t.contact.form.sending}</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>{t.contact.form.btnSend}</span>
                      </>
                    )}
                  </button>
                </fieldset>
                {status === 'success' && (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 p-3.5 rounded-xl text-xs font-semibold"
                  >
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
                    <span>{t.contact.feedback.success}</span>
                  </div>
                )}

                {status === 'error' && (
                  <div
                    role="alert"
                    className="mt-4 flex items-center gap-2.5 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 p-3.5 rounded-xl text-xs font-semibold"
                  >
                    <AlertCircle size={16} className="shrink-0 text-rose-500" />
                    <span>{t.contact.feedback.error}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
