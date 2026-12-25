import { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Languages, Check, Loader2 } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { LANGUAGES, setLanguage, useLanguage } from '../lib/translate';

/** Sun / moon switch with a spin animation. variant: 'header' | 'bar' | 'portal' */
export function ThemeToggle({ variant = 'header', className = '' }) {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  const styles = {
    header: 'h-10 w-10 rounded-xl bg-brand-50 text-brand-600 hover:bg-brand-100 dark-btn',
    bar: 'h-6 w-6 rounded-full text-brand-100 hover:bg-white/10 hover:text-white',
    portal: 'h-9 w-9 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-brand-600',
  }[variant];
  const size = variant === 'bar' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <button type="button" onClick={toggle} className={`relative flex shrink-0 items-center justify-center overflow-hidden transition active:scale-90 ${styles} ${className}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <Sun className={`${size} absolute transition-all duration-500 ${dark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`} />
      <Moon className={`${size} absolute transition-all duration-500 ${dark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
    </button>
  );
}

/** Language picker (Google Translate). variant: 'header' | 'bar' */
export function LanguageSwitcher({ variant = 'header', className = '' }) {
  const lang = useLanguage();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(null);
  const ref = useRef(null);
  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const pick = async (code) => {
    if (code === lang) { setOpen(false); return; }
    setBusy(code);
    await setLanguage(code);
    setBusy(null);
    setOpen(false);
  };

  const btn = variant === 'bar'
    ? 'h-6 gap-1 rounded-full px-2 text-[11px] font-semibold text-brand-100 hover:bg-white/10 hover:text-white'
    : 'h-10 gap-1 rounded-xl bg-brand-50 px-2.5 text-xs font-bold text-brand-700 hover:bg-brand-100 dark-btn';

  return (
    <div ref={ref} className={`relative notranslate ${className}`} translate="no">
      <button type="button" onClick={() => setOpen((v) => !v)} className={`flex shrink-0 items-center transition active:scale-95 ${btn}`} aria-haspopup="listbox" aria-expanded={open} aria-label={`Language: ${current.name}`}>
        <Languages className={variant === 'bar' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'} />
        <span className="uppercase">{current.code}</span>
      </button>
      {open && (
        <div role="listbox" aria-label="Choose language" className={`lang-pop absolute right-0 z-[80] mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-2xl ${variant === 'bar' ? 'top-full' : ''}`}>
          <p className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Choose language</p>
          <ul className="max-h-[min(60vh,22rem)] overflow-y-auto p-1.5">
            {LANGUAGES.map((l, i) => {
              const on = l.code === lang;
              return (
                <li key={l.code} style={{ animationDelay: `${i * 25}ms` }} className="lang-item">
                  <button type="button" role="option" aria-selected={on} onClick={() => pick(l.code)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${on ? 'bg-brand-600 text-white' : 'hover:bg-brand-50'}`}>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold uppercase ${on ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{l.code}</span>
                    <span className="min-w-0 flex-1"><span className="block font-semibold leading-tight">{l.native}</span>{l.native !== l.name && <span className={`text-xs ${on ? 'text-brand-100' : 'text-slate-400'}`}>{l.name}</span>}</span>
                    {busy === l.code ? <Loader2 className="h-4 w-4 animate-spin" /> : on && <Check className="h-4 w-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-slate-100 px-4 py-2 text-[10px] leading-snug text-slate-400">Other languages are translated automatically by Google Translate.</p>
        </div>
      )}
    </div>
  );
}
