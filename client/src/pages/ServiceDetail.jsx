import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, FileText, Clock, IndianRupee, MessageCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useSite, whatsappLink, fallbackServices } from '../context/SiteContext';
import { Seo, PageLoader } from '../components/ui';
import PageHero from '../components/PageHero';
import EnquiryForm from '../components/EnquiryForm';
import ServiceCard from '../components/ServiceCard';
import { inr } from '../lib/utils';
import { categoryInfo, categoryLink } from '../lib/categories';
import NotFound from './NotFound';
import { reveal } from '../components/motion';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { services, content } = useSite();
  const [service, setService] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    setState('loading');
    api.get(`/services/${slug}`)
      .then(({ data }) => { setService(data); setState('ok'); })
      .catch(async (err) => {
        // Our API said "not found": the service really doesn't exist (or is hidden).
        if (err.response?.data?.message) return setState('missing');
        // API unreachable: use the built-in service list.
        const found = (await fallbackServices()).find((s) => s.slug === slug);
        if (found) { setService(found); setState('ok'); } else setState('missing');
      });
  }, [slug]);

  if (state === 'loading') return <PageLoader />;
  if (state === 'missing') return <NotFound />;

  const related = services.filter((s) => s.category === service.category && s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <Seo title={service.title} description={service.short_desc} path={`/services/${service.slug}`} />
      <PageHero eyebrow={service.category} title={service.title} subtitle={service.short_desc} crumbs={[{ label: 'Services', to: '/services' }, { label: service.category, to: categoryLink(service.category) }, { label: service.title }]} image={categoryInfo(service.category).image}>
        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          {service.price_from && <span className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2"><IndianRupee className="h-4 w-4 text-accent-400" /> Starting at <b>{inr(service.price_from)}</b></span>}
          {service.timeline && <span className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2"><Clock className="h-4 w-4 text-accent-400" /> {service.timeline}</span>}
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="space-y-10">
            <div>
              <h2 className="text-2xl font-bold">Overview</h2>
              <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-600">{service.description}</p>
            </div>
            {service.features.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold">What’s included</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.features.map((f, i) => (
                    <li key={f} {...reveal(i * 70, undefined, 'flex gap-3 rounded-xl bg-slate-50 p-4 text-sm transition hover:bg-brand-50')}><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {service.documents.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold">Documents required</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.documents.map((d, i) => (
                    <li key={d} {...reveal(i * 70, undefined, 'flex gap-3 rounded-xl border border-slate-200 p-4 text-sm transition hover:border-brand-300')}><FileText className="h-5 w-5 shrink-0 text-brand-600" />{d}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="rounded-2xl bg-brand-50 p-6">
              <h3 className="font-bold">Are you a CA, consultant or agent?</h3>
              <p className="mt-1 text-sm text-slate-600">Refer clients for this service and earn commission, or offer it under your own brand.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/referral-partner" className="btn-outline btn-sm">Referral Partnership</Link>
                <Link to="/white-label-partner" className="btn-outline btn-sm">White-Label Partnership</Link>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card form-card animate-fade-up p-6 shadow-lg [animation-delay:250ms]">
              <EnquiryForm source="service" defaultService={service.title} compact title="Get started today" />
              <a href={whatsappLink(content.whatsapp, `Hi, I'm interested in ${service.title}.`)} target="_blank" rel="noreferrer" className="btn mt-3 w-full bg-[#25D366] text-white hover:bg-[#1fb757]">
                <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-soft">
          <div className="container-x">
            <h2 className="mb-8 text-2xl font-bold">Related services</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((s) => <ServiceCard key={s.slug} service={s} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
