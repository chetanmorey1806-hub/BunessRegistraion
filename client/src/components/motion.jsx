import { useEffect, useRef, useState } from 'react';

/**
 * Watches the page for elements with the `reveal` class and adds `is-visible`
 * when they scroll into view. Works for content that loads later too.
 */
export function RevealObserver() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    const scan = () => document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  return null;
}

/** Props helper: <div {...reveal(150, 'left', 'extra classes')}> (don't also pass className) */
export const reveal = (delay = 0, anim, extra = '') => ({
  className: `reveal ${extra}`.trim(),
  style: { '--delay': `${delay}ms` },
  ...(anim ? { 'data-anim': anim } : {}),
});

/** Counts up to a value like "5000+" or "120+" when it scrolls into view. */
export function CountUp({ value, duration = 1600 }) {
  const ref = useRef(null);
  const match = String(value ?? '').match(/^(\D*)([\d,]+)(.*)$/);
  const target = match ? Number(match[2].replace(/,/g, '')) : null;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (target == null || !ref.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); return undefined; }
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / duration);
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, duration]);

  if (target == null) return <span>{value}</span>;
  return <span ref={ref} className="notranslate" translate="no">{match[1]}{n.toLocaleString('en-IN')}{match[3]}</span>;
}

/** Cycles through words with a flip-in animation. */
export function RotatingWord({ words, interval = 2200, className = '' }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);
  return (
    <span className="inline-block [perspective:600px]">
      <span key={i} className={`inline-block animate-word ${className}`}>{words[i]}</span>
    </span>
  );
}

/** Thin progress bar at the top showing how far the page is scrolled. */
export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? window.scrollY / h : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-accent-400 via-accent-500 to-brand-500" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
  );
}

/** Soft, slowly moving colour blobs for dark hero backgrounds. */
/** Small glowing dots that drift upwards (used in dark hero areas) */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37) % 100}%`, '--s': `${2 + (i % 4)}px`, '--d': `${9 + (i % 5) * 2.5}s`,
  '--dl': `${-((i * 1.7) % 12)}s`, '--x': `${((i % 7) - 3) * 14}px`,
}));
export function Particles() {
  return <div className="particles" aria-hidden="true">{SPARKS.map((st, i) => <i key={i} style={st} />)}</div>;
}

export function Blobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Particles />
      <div className="absolute -left-24 -top-24 h-96 w-96 animate-blob rounded-full bg-brand-500/30 blur-3xl" />
      <div className="absolute -right-20 top-1/3 h-80 w-80 animate-blob rounded-full bg-accent-500/20 blur-3xl [animation-delay:-5s]" />
      <div className="absolute -bottom-32 left-1/3 h-96 w-96 animate-blob rounded-full bg-violet-500/20 blur-3xl [animation-delay:-9s]" />
    </div>
  );
}

/** "Swipe" hint shown only on phones under a .snap-row */
export function SwipeHint({ text = 'Swipe to see more' }) {
  return (
    <p className="-mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 sm:hidden">
      {text} <span className="animate-nudge">→</span>
    </p>
  );
}
