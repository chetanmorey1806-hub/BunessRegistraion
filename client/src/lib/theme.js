import { useEffect, useState } from 'react';

const KEY = 'rn_theme';
const EVT = 'rn-theme-change';

export const getTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

export function setTheme(theme) {
  const root = document.documentElement;
  // Short cross-fade while colours switch
  root.classList.add('theme-anim');
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#060d1f' : '#0a1a3a');
  window.dispatchEvent(new Event(EVT));
  setTimeout(() => root.classList.remove('theme-anim'), 450);
}

export function useTheme() {
  const [theme, setT] = useState(getTheme);
  useEffect(() => {
    const on = () => setT(getTheme());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}
