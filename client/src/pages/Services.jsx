import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MessageCircle, ArrowRight, ChevronRight } from 'lucide-react';
import { useSite, whatsappLink } from '../context/SiteContext';
import { reveal } from '../components/motion';
import { Seo, PageLoader, Empty } from '../components/ui';
import PageHero from '../components/PageHero';
import ServiceCard from '../components/ServiceCard';
import { CATEGORIES, SERVICE_CATEGORIES, categoryInfo } from '../lib/categories';
import { iconFor } from '../lib/utils';

/** Category name, tagline and sub tagline. */
function CategoryHeading({ info, count }) {
  const Icon = info.icon;
  return (
    <div className="flex items-start gap-4">
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${info.theme.grad}`}><Icon className="h-7 w-7" /></span>
      <div className="min-w-0">
        <p className={`text-xs font-bold uppercase tracking-wider ${info.theme.soft.split(' ')[1]}`}>{info.name} · {count} services</p>
        <h2 className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">{info.tagline}</h2>
        <p className="mt-1 text-sm text-slate-500">{info.text}</p>
      </div>
    </div>
  );
}

/** Overview card: one category with links to all its sub-services. */
function CategoryPanel({ info, services, onOpen }) {
  return (
    <section className="card flex h-full flex-col p-5 sm:p-7">
      <CategoryHeading info={info} count={services.length} />
      <ul className="mt-5 grid flex-1 content-start gap-x-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
        {services.map((s) => {
          const Icon = iconFor(s.icon);
          return (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`} className="group flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700">
                <Icon className="h-4 w-4 shrink-0 text-brand-600" /><span className="min-w-0 flex-1">{s.title}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onOpen} className="btn-outline btn-sm group mt-5 self-start">View details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></button>
    </section>
  );
}

export default function Services() {
  const { services, loading, content } = useSite();
  const [params, setParams] = useSearchParams();
  const cat = CATEGORIES.includes(params.get('category')) ? params.get('category') : 'All';
  const setCat = (c) => setParams(c === 'All' ? {} : { category: c }, { replace: true });
  const [term, setTerm] = useState('');

  const list = useMemo(() => services.filter((s) =>
    (cat === 'All' || s.category === cat) &&
    (!term || `${s.title} ${s.short_desc} ${s.category}`.toLowerCase().includes(term.toLowerCase())),
  ), [services, cat, term]);
  const overview = cat === 'All' && !term;
  const openCategory = (c) => { setCat(c); document.getElementById('service-list')?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <>
      <Seo title="Our Services" description="Business registration, GST, income tax, accounting, ROC compliance, licences, startup services and audit — all online with RegisterNow." path="/services" />
      <PageHero eyebrow="Services" title="Business registration, taxation & compliance services" subtitle="Choose from our full range of professional services, delivered online by qualified experts." crumbs={[{ label: 'Services' }]} image="/images/services-hero.jpg" />

      <section id="service-list" className="section scroll-mt-16 bg-soft">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {['All', ...CATEGORIES].map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${cat === c ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>{c}</button>
              ))}
            </div>
            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search services…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search services" />
            </div>
          </div>
          {cat !== 'All' && <div className="mb-8"><CategoryHeading info={categoryInfo(cat)} count={services.filter((s) => s.category === cat).length} /></div>}
          {loading ? <PageLoader /> : overview && list.length ? (
            <div className="grid gap-6 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
              {SERVICE_CATEGORIES.map((c) => {
                const items = list.filter((s) => s.category === c.name);
                return items.length > 0 && <CategoryPanel key={c.name} info={c} services={items} onOpen={() => openCategory(c.name)} />;
              })}
            </div>
          ) : list.length ? (
            <div key={cat + term} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s, i) => <div key={s.slug} className="svc-in" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}><ServiceCard service={s} index={i} /></div>)}
            </div>
          ) : <Empty title="No services found" text="Try a different category or search term." />}
        </div>
      </section>

      {/* Help banner */}
      <section className="bg-soft pb-12 md:pb-24">
        <div className="container-x">
          <div {...reveal(0, 'zoom', 'relative isolate overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-10 md:py-16')}>
            <img src="/images/banner-professional.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-900/30" />
            <h2 className="max-w-lg text-2xl font-extrabold text-white md:text-4xl">Not sure which service you need?</h2>
            <p className="mt-3 max-w-lg text-brand-100">Tell us about your business — our experts will suggest the right registrations and filings, free of cost.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/contact" className="btn-accent group">Free consultation <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
              <a href={whatsappLink(content.whatsapp, 'Hi, I need help choosing the right service.')} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1fb757]"><MessageCircle className="h-4 w-4" /> WhatsApp us</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
