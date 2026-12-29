import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Blobs } from './motion';
import { T } from '../lib/i18n';

export default function PageHero({ eyebrow, title, subtitle, crumbs = [], children, image }) {
  return (
    <section className="hero-grid relative isolate overflow-hidden bg-brand-950 text-white">
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover" fetchpriority="high" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-950/50" />
        </>
      )}
      <Blobs />
      <div className="container-x stagger relative py-16 md:py-24">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-xs text-brand-200">
          <Link to="/" className="hover:text-white">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" />
              {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}
            </span>
          ))}
        </nav>
        {eyebrow && <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-400">{eyebrow}</p>}
        <h1 className="hero-title max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl"><T>{title}</T></h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-brand-100 md:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <div className={`reveal mb-10 md:mb-12 ${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      {eyebrow && (
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700 shadow-sm backdrop-blur sm:text-xs">
          <span className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-accent-500 opacity-70" /><span className="relative h-1.5 w-1.5 rounded-full bg-accent-500" /></span>
          {eyebrow}
        </p>
      )}
      <h2 className="title-shine text-[1.7rem] font-extrabold leading-tight tracking-tight sm:text-3xl md:text-4xl"><T>{title}</T></h2>
      <span className={`heading-bar ${center ? 'center' : ''}`} aria-hidden="true" />
      {subtitle && <p className="mt-4 text-[0.95rem] leading-relaxed text-slate-500 md:text-base">{subtitle}</p>}
    </div>
  );
}
