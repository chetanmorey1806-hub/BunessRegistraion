import { useCallback, useEffect, useRef, useState } from 'react';
import SmartLink from './SmartLink';
import { ChevronLeft, ChevronRight, Quote, Star, ArrowRight } from 'lucide-react';
import { Particles } from './motion';

/** Shared slider logic: autoplay, pause on hover, keyboard arrows, touch swipe. */
export function useSlider(count, interval = 6000, { pauseOnHover = true } = {}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  useEffect(() => {
    if (paused || count < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(next, interval);
    return () => clearTimeout(t);
  }, [index, paused, count, interval, next]);

  const bind = {
    onMouseEnter: () => pauseOnHover && setPaused(true),
    onMouseLeave: () => setPaused(false),
    onTouchStart: (e) => { touchX.current = e.touches[0].clientX; if (pauseOnHover) setPaused(true); },
    onTouchEnd: (e) => {
      const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
      if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
      touchX.current = null;
      setPaused(false);
    },
    onKeyDown: (e) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    },
  };
  return { index, go, next, prev, paused, bind };
}

function Arrow({ dir, onClick, className = '' }) {
  const Icon = dir === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <button type="button" onClick={onClick} aria-label={dir === 'prev' ? 'Previous slide' : 'Next slide'}
      className={`flex h-11 w-11 items-center justify-center rounded-full border transition duration-300 hover:scale-110 ${className}`}>
      <Icon className="h-5 w-5" />
    </button>
  );
}

/** "Headline — supporting line": the part after the dash goes on its own smaller line. */
function HeroTitle({ text = '' }) {
  const [main, ...rest] = String(text).split(' — ');
  if (!rest.length) return text;
  return <>{main} <span className="mt-4 block text-2xl font-bold leading-snug text-accent-400 sm:text-3xl">{rest.join(' — ')}</span></>;
}

/**
 * Full-width hero slider with cross-fading background photos (slow zoom),
 * animated captions, arrows, dots and an autoplay progress bar.
 * `aside` is rendered on the right and stays fixed while slides change.
 */
export function HeroSlider({ slides, aside, proof, interval = 5000 }) {
  // Keeps running all the time (no pause on hover or touch).
  const { index, go, next, prev, paused, bind } = useSlider(slides.length, interval, { pauseOnHover: false });

  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white" aria-roledescription="carousel" aria-label="Highlights" tabIndex={0} {...bind}>
      {/* Background photos */}
      {slides.map((s, i) => (
        <div key={i} className={`absolute inset-0 -z-10 transition-opacity duration-700 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== index}>
          <img src={s.image} alt="" className={`h-full w-full object-cover ${i === index ? 'animate-kenburns' : ''}`} loading={i === 0 ? 'eager' : 'lazy'} fetchpriority={i === 0 ? 'high' : 'auto'} />
        </div>
      ))}
      {/* Darker on the text side, clearer photo on the right */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/75 to-brand-950/45 lg:via-brand-950/60 lg:to-brand-950/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/85 via-transparent to-brand-950/20" />
      <div className="hero-tint absolute inset-0 -z-10" aria-hidden="true" />
      <div className="hero-beam absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-0 -z-10"><Particles /></div>

      <div className="container-x grid min-h-[640px] items-center gap-12 py-16 md:py-20 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative">
          {/* All slides stay in the page (stacked); only the active one is shown.
              This keeps the height steady and lets page translation handle every slide once. */}
          <div className="hero-slides grid">
          {slides.map((s, i) => (
            <div key={i} className={`[grid-area:1/1] ${i === index ? 'stagger' : 'pointer-events-none invisible opacity-0'}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} aria-hidden={i !== index} inert={i !== index ? '' : undefined}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-400 backdrop-blur">
                {s.icon && <s.icon className="h-3.5 w-3.5" />} {s.eyebrow}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl lg:text-6xl"><HeroTitle text={s.title} /></h1>
              <p className="mt-5 max-w-xl text-base text-brand-100 md:text-lg">{s.text}</p>
              {s.points?.length > 0 && (
                <ul className="mt-6 grid max-w-lg grid-cols-2 gap-2.5 text-sm text-brand-100">
                  {s.points.map((p) => <li key={p} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent-400" />{p}</li>)}
                </ul>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <SmartLink to={s.cta.to} className="btn-accent group px-6 py-3 text-base">{s.cta.label} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></SmartLink>
                {s.cta2 && <SmartLink to={s.cta2.to} className="btn border border-white/30 px-6 py-3 text-base text-white backdrop-blur hover:bg-white/10">{s.cta2.label}</SmartLink>}
              </div>
            </div>
          ))}
          </div>

          {/* Social proof */}
          {proof && <div className="hero-proof mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex -space-x-3">
              {['/images/person-1.jpg', '/images/person-2.jpg', '/images/person-3.jpg', '/images/person-4.jpg'].map((src, i) => (
                <img key={src} src={src} alt="" className="h-10 w-10 rounded-full border-2 border-brand-950 object-cover shadow-lg" style={{ animationDelay: `${400 + i * 120}ms` }} loading="lazy" />
              ))}
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-950 bg-gradient-to-br from-accent-400 to-pink-500 text-[10px] font-extrabold text-white shadow-lg notranslate" translate="no" style={{ animationDelay: '880ms' }}>{proof.short}</span>
            </div>
            <div>
              <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-accent-400 text-accent-400" />)}</div>
              <p className="mt-0.5 text-xs text-brand-100 sm:text-sm">Trusted by <b className="text-white">{proof.count}</b> businesses across India</p>
            </div>
          </div>}

          {/* Controls */}
          <div className="mt-6 flex items-center gap-3 sm:gap-4">
            <Arrow dir="prev" onClick={prev} className="border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white hover:text-brand-900" />
            {/* Photo thumbnails (tablet and up) */}
            <div className="hidden items-center gap-2.5 sm:flex">
              {slides.map((s, i) => (
                <button key={i} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index}
                  className={`hero-thumb group relative h-12 w-16 overflow-hidden rounded-xl transition duration-500 ${i === index ? 'is-on' : ''}`}>
                  <img src={s.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
                  <span className="absolute inset-0 bg-brand-950/50 transition duration-500 group-hover:bg-brand-950/20" aria-hidden="true" />
                  {i === index && (
                    <span key={`${index}-${paused}`} className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-accent-400 to-pink-500"
                      style={{ animation: paused ? 'none' : `progress ${interval}ms linear forwards`, width: paused ? '100%' : undefined }} />
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              {slides.map((s, i) => (
                <button key={i} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ${i === index ? 'w-12 bg-white/25' : 'w-2 bg-white/40 hover:bg-white/70'}`}>
                  {i === index && (
                    <span key={`${index}-${paused}`} className="absolute inset-y-0 left-0 rounded-full bg-accent-400"
                      style={{ animation: paused ? 'none' : `progress ${interval}ms linear forwards`, width: paused ? '100%' : undefined }} />
                  )}
                </button>
              ))}
            </div>
            <Arrow dir="next" onClick={next} className="border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white hover:text-brand-900" />
            <span className="ml-1 font-mono text-sm text-brand-200 notranslate" translate="no">{String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
          </div>
        </div>

        {aside && <div className="relative">{aside}</div>}
      </div>
    </section>
  );
}

/** One testimonial at a time, with photo; testimonials cross-fade. */
export function TestimonialSlider({ items, interval = 7000 }) {
  const { index, go, next, prev, bind } = useSlider(items.length, interval);
  return (
    <div className="relative mx-auto max-w-4xl" tabIndex={0} aria-roledescription="carousel" aria-label="Testimonials" {...bind}>
      <div className="overflow-hidden rounded-3xl">
        <div className="grid">
          {items.map((t, i) => (
            <figure key={i} className={`[grid-area:1/1] px-1 transition-opacity duration-700 ease-in-out ${i === index ? 'opacity-100' : 'pointer-events-none invisible opacity-0'}`} aria-hidden={i !== index} inert={i !== index ? '' : undefined}>
              <div className="card grid items-center gap-8 p-8 md:grid-cols-[220px_1fr] md:p-10">
                <div className="relative mx-auto">
                  <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 opacity-80 blur-sm" />
                  <img src={t.photo || '/images/office.jpg'} alt={t.name} className="relative h-40 w-40 rounded-full border-4 border-white object-cover md:h-48 md:w-48" loading="lazy" />
                  <div className="absolute -bottom-2 -right-2 rounded-full bg-brand-600 p-3 text-white shadow-lg"><Quote className="h-5 w-5" /></div>
                </div>
                <div className="text-center md:text-left">
                  <div className="mb-3 flex justify-center gap-0.5 md:justify-start">{Array.from({ length: 5 }).map((_, s) => <Star key={s} className="h-5 w-5 fill-accent-400 text-accent-400" />)}</div>
                  <blockquote className="text-lg leading-relaxed text-slate-700 md:text-xl">“{t.text}”</blockquote>
                  <figcaption className="mt-5"><p className="font-bold text-slate-900">{t.name}</p><p className="text-sm text-slate-500">{t.role}</p></figcaption>
                </div>
              </div>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <Arrow dir="prev" onClick={prev} className="border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:bg-brand-600 hover:text-white" />
        <div className="flex gap-2">
          {items.map((t, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`Show testimonial ${i + 1}`} aria-current={i === index}
              className={`h-2.5 rounded-full transition-all duration-500 ${i === index ? 'w-8 bg-brand-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`} />
          ))}
        </div>
        <Arrow dir="next" onClick={next} className="border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:bg-brand-600 hover:text-white" />
      </div>
    </div>
  );
}
