// Website translation through the Google Translate website widget.
// Nothing is loaded from Google until a visitor picks a language other than English.
import { useEffect, useState } from 'react';

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
];
const CODES = LANGUAGES.map((l) => l.code);
const EVT = 'rn-lang-change';

function readCookieLang() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-zA-Z-]+)/);
  return m && CODES.includes(m[1]) ? m[1] : 'en';
}

function writeCookie(value) {
  const host = window.location.hostname;
  const expire = value ? '' : 'expires=Thu, 01 Jan 1970 00:00:00 GMT;';
  const v = value ? `googtrans=${value}` : 'googtrans=';
  document.cookie = `${v};${expire}path=/`;
  // Google also reads the cookie set on the parent domain (live site)
  if (host.includes('.') && !/^\d+(\.\d+){3}$/.test(host)) {
    document.cookie = `${v};${expire}path=/;domain=.${host.replace(/^www\./, '')}`;
  }
}

let scriptPromise;
function loadGoogle() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (!document.getElementById('google_translate_element')) {
      const holder = document.createElement('div');
      holder.id = 'google_translate_element';
      holder.style.display = 'none';
      document.body.appendChild(holder);
    }
    window.googleTranslateInit = () => {
      // eslint-disable-next-line no-new
      new window.google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: CODES.join(','), autoDisplay: false }, 'google_translate_element');
      resolve();
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateInit';
    s.async = true;
    s.onerror = () => { scriptPromise = null; reject(new Error('Translation service could not be loaded')); };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

const waitForCombo = (tries = 40) => new Promise((resolve) => {
  const tick = (n) => {
    const el = document.querySelector('select.goog-te-combo');
    if (el || n <= 0) resolve(el);
    else setTimeout(() => tick(n - 1), 150);
  };
  tick(tries);
});

export const currentLang = () => readCookieLang();

/** Switch the website language. English removes the translation (page reloads). */
export async function setLanguage(code) {
  if (!CODES.includes(code)) return;
  if (code === 'en') {
    writeCookie(null);
    window.location.reload();
    return;
  }
  writeCookie(`/en/${code}`);
  window.dispatchEvent(new Event(EVT));
  try {
    await loadGoogle();
    const combo = await waitForCombo();
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event('change'));
    } else {
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
}

/** Call once at start-up: re-applies a saved language choice. */
export function initTranslation() {
  if (readCookieLang() !== 'en') loadGoogle().catch(() => {});
}

export function useLanguage() {
  const [lang, setLang] = useState(readCookieLang);
  useEffect(() => {
    const on = () => setLang(readCookieLang());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return lang;
}
