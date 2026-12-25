import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SectionHeading } from './PageHero';
import ServiceCard from './ServiceCard';
import { reveal } from './motion';
import { CATEGORIES, SERVICE_CATEGORIES, categoryInfo, categoryLink } from '../lib/categories';

/** Home page "Our Services" section: animated category tabs + service cards. */
export default function ServicesShowcase() {
  const { services } = useSite();
  const [tab, setTab] = useState(CATEGORIES[0]);
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const [active, setActive] = useState(0);
  const tabRefs = useRef({});
  const barRef = useRef(null);
  const rowRef = useRef(null);

  const all = services.filter((s) => s.category === tab);
  const visible = all.slice(0, 6);
  const count = (c) => services.filter((s) => s.category === c).length;

  // Slide the highlight pill under the active tab
  useLayoutEffect(() => {
    const place = () => {
      const el = tabRefs.current[tab];
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [tab, services.length]);

  const choose = (c) => {
    setTab(c);
    setActive(0);
    rowRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    tabRefs.current[c]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  // Phone carousel: track which card is in view for the dots
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    const onScroll = () => {
      const first = row.children[0];
      if (!first) return;
      const step = first.getBoundingClientRect().width + 16;
      setActive(Math.min(row.children.length - 1, Math.round(row.scrollLeft / step)));
    };
    row.addEventListener('scroll', onScroll, { passive: true });
    return () => row.removeEventListener('scroll', onScroll);
  }, [tab]);
  const goTo = (i) => {
    const row = rowRef.current;
    const el = row?.children[i];
    if (el) row.scrollTo({ left: el.offsetLeft - row.offsetLeft - (row.clientWidth - el.clientWidth) / 2, behavior: 'smooth' });
  };

  const info = categoryInfo(tab);

  return (
    <section className="section bg-soft relative isolate overflow-hidden">
      <span className="svc-deco -left-24 top-24 -z-10 h-72 w-72 bg-brand-300/40" aria-hidden="true" />
      <span className="svc-deco -right-24 bottom-10 -z-10 h-80 w-80 bg-accent-300/40 [animation-delay:-6s]" aria-hidden="true" />

      <div className="container-x">
        <div {...reveal()}>
          <SectionHeading eyebrow="Our Services" title="Everything your business needs, under one roof" subtitle="From incorporation to annual compliance — choose a service and our experts take care of the rest." />
        </div>

        {/* Category tabs */}
        <div {...reveal(100, undefined, '-mx-4 mb-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden')}>
          <div className="mx-auto w-max">
            <div ref={barRef} role="tablist" aria-label="Service categories" className="cat-tabs">
              <span className="cat-pill" style={{ left: pill.left, width: pill.width }} aria-hidden="true" />
              {SERVICE_CATEGORIES.map(({ name: c, short, icon: Icon }) => {
                const on = tab === c;
                return (
                  <button
                    key={c}
                    ref={(el) => { tabRefs.current[c] = el; }}
                    role="tab"
                    aria-selected={on}
                    title={c}
                    onClick={() => choose(c)}
                    className={`relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-300 ${on ? 'text-white' : 'text-slate-600 hover:text-brand-700'}`}
                  >
                    <Icon className={`h-4 w-4 transition duration-500 ${on ? 'rotate-[-8deg] scale-110' : ''}`} />
                    {short}
                    <span className={`rounded-full px-1.5 text-[11px] leading-5 transition-colors duration-300 ${on ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{count(c)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div key={`line-${tab}`} className="mx-auto mb-8 max-w-2xl animate-fade-in text-balance text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{tab}</p>
          <h3 className="mt-1.5 text-xl font-extrabold sm:text-2xl">{info.tagline}</h3>
          <p className="mt-1.5 text-sm text-slate-500">{info.text}</p>
        </div>

        {/* Cards: swipe row on phones, grid from tablets */}
        <div key={tab} ref={rowRef} className="snap-row sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: '1200px' }}>
          {visible.map((s, i) => (
            <div key={s.slug} className="svc-in" style={{ animationDelay: `${i * 90}ms` }}>
              <ServiceCard service={s} index={i} />
            </div>
          ))}
        </div>

        {/* Phone carousel dots */}
        {visible.length > 1 && (
          <div className="mt-1 flex items-center justify-center gap-1.5 sm:hidden" aria-hidden="true">
            {visible.map((s, i) => (
              <button key={s.slug} type="button" tabIndex={-1} onClick={() => goTo(i)} className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-brand-600' : 'w-2 bg-slate-300'}`} />
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {all.length > visible.length && (
            <Link to={categoryLink(tab)} className="btn-primary group">
              All {all.length} {info.short} services <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          )}
          <Link to="/services" className="btn-outline group">View all services <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
        </div>
      </div>
    </section>
  );
}
