import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MessageCircle, ArrowRight } from 'lucide-react';
import { useSite, whatsappLink } from '../context/SiteContext';
import { reveal } from '../components/motion';
import { Seo, PageLoader, Empty } from '../components/ui';
import PageHero from '../components/PageHero';
import ServiceCard from '../components/ServiceCard';
import { CATEGORIES } from '../lib/utils';

export default function Services() {
  const { services, loading, content } = useSite();
  const [params, setParams] = useSearchParams();
  const cat = CATEGORIES.includes(params.get('category')) ? params.get('category') : 'All';
  const setCat = (c) => setParams(c === 'All' ? {} : { category: c }, { replace: true });
  const [term, setTerm] = useState('');

  const list = useMemo(() => services.filter((s) =>
    (cat === 'All' || s.category === cat) &&
    (!term || `${s.title} ${s.short_desc}`.toLowerCase().includes(term.toLowerCase())),
  ), [services, cat, term]);

  return (
    <>
      <Seo title="Our Services" description="Company registration, LLP, GST registration & returns, income tax, TDS, ROC compliance, trademark, FSSAI, IEC and more — all online with RegisterNow." path="/services" />
      <PageHero eyebrow="Services" title="Business registration, taxation & compliance services" subtitle="Choose from our full range of professional services, delivered online by qualified experts." crumbs={[{ label: 'Services' }]} image="/images/services-hero.jpg" />

      <section className="section bg-slate-50">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {['All', ...CATEGORIES].map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${cat === c ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>{c}</button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search services…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search services" />
            </div>
          </div>
          {loading ? <PageLoader /> : list.length ? (
            <div key={cat + term} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s, i) => <div key={s.slug} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}><ServiceCard service={s} /></div>)}
            </div>
          ) : <Empty title="No services found" text="Try a different category or search term." />}
        </div>
      </section>

      {/* Help banner */}
      <section className="pb-12 md:pb-24 bg-slate-50">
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
