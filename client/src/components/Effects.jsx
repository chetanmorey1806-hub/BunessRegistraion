import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Water-ripple on every button. Drawn in its own layer above the button, so the button itself is untouched. */
export function Ripples() {
  useEffect(() => {
    const onDown = (e) => {
      const btn = e.target.closest?.('.btn-primary, .btn-accent, .btn-outline, .btn, .tab-chip');
      if (!btn || btn.disabled || calm()) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const box = document.createElement('span');
      const dot = document.createElement('i');
      box.className = 'ripple';
      Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: getComputedStyle(btn).borderRadius, color: getComputedStyle(btn).color });
      Object.assign(dot.style, { left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px`, width: `${size}px`, height: `${size}px` });
      box.append(dot);
      document.body.append(box);
      setTimeout(() => box.remove(), 650);
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  return null;
}

/** Desktop "back to top" button; its ring fills as the page is scrolled. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  const ring = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      ring.current?.style.setProperty('stroke-dashoffset', String(1 - (h > 0 ? Math.min(1, window.scrollY / h) : 0)));
      setShow(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button type="button" aria-label="Back to top" tabIndex={show ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })}
      className={`group fixed bottom-24 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700 shadow-xl transition duration-500 hover:-translate-y-1 lg:flex ${show ? 'opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="3" aria-hidden="true">
        <circle cx="24" cy="24" r="22" className="stroke-slate-200" />
        <circle ref={ring} cx="24" cy="24" r="22" pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round" className="stroke-accent-500" />
      </svg>
      <ArrowUp className="h-5 w-5 transition group-hover:-translate-y-0.5" />
    </button>
  );
}
